import type { Prisma } from '@prisma/client';
import type {
  BoardObject,
  BoardOperationMessage,
  ParticipantInfo,
  RoomSnapshot,
  RoomThemeId,
} from '@huddle/shared';
import { prisma } from '../db/prisma';

const roomQueues = new Map<string, Promise<unknown>>();
const dirtyRooms = new Set<string>();

/**
 * Serializes async board operations per room so sequenceNumber and object versions
 * remain strictly ordered without race conditions.
 */
export function enqueueRoomOperation<T>(roomId: string, task: () => Promise<T>): Promise<T> {
  const previous = roomQueues.get(roomId) ?? Promise.resolve();
  const next = previous.then(task, task);
  roomQueues.set(
    roomId,
    next.catch(() => undefined),
  );
  return next;
}

export function serializeParticipant(p: {
  id: string;
  displayName: string;
  role: string;
  color: string;
  joinedAt: Date;
  lastSeenAt: Date;
  isOnline: boolean;
}): ParticipantInfo {
  return {
    id: p.id,
    displayName: p.displayName,
    role: p.role === 'host' ? 'host' : 'guest',
    color: p.color,
    joinedAt: p.joinedAt.toISOString(),
    lastSeenAt: p.lastSeenAt.toISOString(),
    isOnline: p.isOnline,
  };
}

export async function getRoomSnapshot(roomId: string): Promise<RoomSnapshot | null> {
  const room = await prisma.room.findUnique({
    where: { id: roomId },
    include: {
      participants: { orderBy: { joinedAt: 'asc' } },
      objects: true,
    },
  });

  if (!room) return null;

  const objects: BoardObject[] = room.objects.map((row) => ({
    ...(row.properties as Record<string, unknown>),
    id: row.id,
    type: row.type as BoardObject['type'],
    version: row.version,
    createdBy: row.createdBy,
    updatedAt: row.updatedAt.toISOString(),
  })) as BoardObject[];

  return {
    room: {
      id: room.id,
      name: room.name,
      theme: room.theme as RoomThemeId,
      maxParticipants: room.maxParticipants,
      participantCount: room.participants.length,
      onlineCount: room.participants.filter((p) => p.isOnline).length,
      createdAt: room.createdAt.toISOString(),
    },
    participants: room.participants.map(serializeParticipant),
    objects,
    latestSequence: room.latestSequence,
  };
}

export interface AcceptedOperationResult {
  duplicate: boolean;
  sequenceNumber: number;
  appliedObject?: BoardObject;
  deletedObjectId?: string;
  cleared?: boolean;
  theme?: RoomThemeId;
}

export async function applyAndPersistOperation(
  op: BoardOperationMessage,
): Promise<AcceptedOperationResult> {
  return enqueueRoomOperation(op.roomId, async () => {
    // 1. Duplicate operation protection
    const existingOp = await prisma.boardOperation.findUnique({
      where: {
        roomId_operationId: {
          roomId: op.roomId,
          operationId: op.operationId,
        },
      },
    });
    if (existingOp) {
      return { duplicate: true, sequenceNumber: existingOp.sequenceNumber };
    }

    // 2. Apply inside a transaction with monotonic sequence number
    const result = await prisma.$transaction(async (tx) => {
      const room = await tx.room.update({
        where: { id: op.roomId },
        data: { latestSequence: { increment: 1 } },
        select: { latestSequence: true },
      });
      const seq = room.latestSequence;

      let appliedObject: BoardObject | undefined;
      let deletedObjectId: string | undefined;
      let cleared = false;
      let theme: RoomThemeId | undefined;

      if (op.type === 'OBJECT_ADD') {
        const obj = (op.payload as { object: BoardObject }).object;
        const existingObj = await tx.boardObject.findUnique({
          where: { id: obj.id },
          select: { roomId: true },
        });
        if (existingObj && existingObj.roomId !== op.roomId) {
          throw new Error('OBJECT_ID_CONFLICT');
        }
        const created = await tx.boardObject.upsert({
          where: { id: obj.id },
          update: {
            type: obj.type,
            properties: obj as unknown as Prisma.InputJsonValue,
            version: { increment: 1 },
          },
          create: {
            id: obj.id,
            roomId: op.roomId,
            type: obj.type,
            properties: obj as unknown as Prisma.InputJsonValue,
            version: 1,
            createdBy: op.actorId,
          },
        });
        appliedObject = {
          ...(created.properties as Record<string, unknown>),
          id: created.id,
          version: created.version,
          updatedAt: created.updatedAt.toISOString(),
        } as BoardObject;
      } else if (op.type === 'OBJECT_UPDATE') {
        const payload = op.payload as {
          id: string;
          baseVersion: number;
          changes: Partial<BoardObject>;
        };
        const current = await tx.boardObject.findUnique({
          where: { id: payload.id },
        });
        if (current && current.roomId === op.roomId) {
          const currentProps = current.properties as Record<string, unknown>;
          // Merge incoming field changes cleanly without clobbering unrelated fields
          const mergedProps = {
            ...currentProps,
            ...payload.changes,
            id: current.id,
            type: current.type,
            createdBy: current.createdBy,
            version: current.version + 1,
            updatedAt: new Date().toISOString(),
          };
          const updated = await tx.boardObject.update({
            where: { id: current.id },
            data: {
              properties: mergedProps as Prisma.InputJsonValue,
              version: current.version + 1,
            },
          });
          appliedObject = {
            ...(updated.properties as Record<string, unknown>),
            id: updated.id,
            version: updated.version,
            updatedAt: updated.updatedAt.toISOString(),
          } as BoardObject;
        }
      } else if (op.type === 'OBJECT_DELETE') {
        const payload = op.payload as { id: string };
        const current = await tx.boardObject.findUnique({
          where: { id: payload.id },
          select: { id: true, roomId: true },
        });
        if (current && current.roomId === op.roomId) {
          await tx.boardObject.delete({ where: { id: payload.id } });
        }
        deletedObjectId = payload.id;
      } else if (op.type === 'BOARD_CLEAR') {
        await tx.boardObject.deleteMany({ where: { roomId: op.roomId } });
        cleared = true;
      } else if (op.type === 'THEME_CHANGE') {
        const payload = op.payload as { theme: RoomThemeId };
        await tx.room.update({
          where: { id: op.roomId },
          data: { theme: payload.theme },
        });
        theme = payload.theme;
      }

      await tx.boardOperation.create({
        data: {
          roomId: op.roomId,
          operationId: op.operationId,
          sequenceNumber: seq,
          operationType: op.type,
          payload: op.payload as Prisma.InputJsonValue,
          actorId: op.actorId,
        },
      });

      return {
        duplicate: false,
        sequenceNumber: seq,
        appliedObject,
        deletedObjectId,
        cleared,
        theme,
      };
    });

    dirtyRooms.add(op.roomId);
    return result;
  });
}

// Periodic board persistence heartbeat (flushes room updatedAt timestamps cleanly)
let persistenceTimer: NodeJS.Timeout | null = null;
export function startPeriodicPersistenceFlush() {
  if (persistenceTimer) return;
  persistenceTimer = setInterval(async () => {
    if (dirtyRooms.size === 0) return;
    const batch = Array.from(dirtyRooms);
    dirtyRooms.clear();
    try {
      await prisma.room.updateMany({
        where: { id: { in: batch } },
        data: { updatedAt: new Date() },
      });
    } catch (err) {
      console.error('[Persistence Flush] Error:', err);
    }
  }, 15_000);
}
