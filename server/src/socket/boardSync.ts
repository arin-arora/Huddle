import crypto from 'crypto';
import type { Server, Socket } from 'socket.io';
import {
  boardOperationSchema,
  cursorMoveSchema,
  reactionSendSchema,
  type BoardOperationMessage,
} from '@huddle/shared';
import { prisma } from '../db/prisma';
import { verifySessionToken } from '../utils/security';
import {
  applyAndPersistOperation,
  getRoomSnapshot,
  serializeParticipant,
} from '../services/roomState';

interface SocketData {
  participantId: string;
  roomId: string;
  displayName: string;
  color: string;
}

export function registerBoardSocketHandlers(io: Server) {
  io.use(async (socket, next) => {
    const token =
      typeof socket.handshake.auth?.sessionToken === 'string'
        ? socket.handshake.auth.sessionToken
        : null;

    if (!token) {
      next(new Error('UNAUTHORIZED'));
      return;
    }

    const claims = verifySessionToken(token);
    if (!claims) {
      next(new Error('INVALID_TOKEN'));
      return;
    }

    try {
      const participant = await prisma.participant.findUnique({
        where: { id: claims.participantId },
      });

      if (!participant || participant.roomId !== claims.roomId) {
        next(new Error('FORBIDDEN'));
        return;
      }

      (socket.data as SocketData) = {
        participantId: participant.id,
        roomId: participant.roomId,
        displayName: participant.displayName,
        color: participant.color,
      };

      next();
    } catch (err) {
      console.error('[Socket Auth Error]:', err);
      next(new Error('AUTH_ERROR'));
    }
  });

  io.on('connection', async (socket: Socket) => {
    const data = socket.data as SocketData;
    const roomChannel = `room:${data.roomId}`;

    await socket.join(roomChannel);

    await prisma.participant.update({
      where: { id: data.participantId },
      data: { isOnline: true, lastSeenAt: new Date() },
    });

    const snapshot = await getRoomSnapshot(data.roomId);
    if (snapshot) {
      socket.emit('room:snapshot', snapshot);
      io.to(roomChannel).emit('room:participants', snapshot.participants);
    }

    // Handle ordered, server-validated board operations
    socket.on(
      'board:operation',
      async (rawOp: unknown, ack?: (res: { ok: boolean; error?: string; sequenceNumber?: number }) => void) => {
        const parsed = boardOperationSchema.safeParse(rawOp);
        if (!parsed.success) {
          ack?.({ ok: false, error: 'Invalid board operation payload.' });
          return;
        }

        const op = parsed.data as BoardOperationMessage;

        // Enforce room-level & actor authorization
        if (op.roomId !== data.roomId || op.actorId !== data.participantId) {
          ack?.({ ok: false, error: 'Unauthorized operation for this room or participant.' });
          return;
        }

        try {
          const result = await applyAndPersistOperation(op);
          if (result.duplicate) {
            ack?.({ ok: true, sequenceNumber: result.sequenceNumber });
            return;
          }

          io.to(roomChannel).emit('board:operation:accepted', {
            operationId: op.operationId,
            roomId: op.roomId,
            type: op.type,
            actorId: op.actorId,
            sequenceNumber: result.sequenceNumber,
            appliedObject: result.appliedObject,
            deletedObjectId: result.deletedObjectId,
            cleared: result.cleared,
            theme: result.theme,
          });

          ack?.({ ok: true, sequenceNumber: result.sequenceNumber });
        } catch (err) {
          console.error('[Socket Operation Error]:', err);
          ack?.({ ok: false, error: 'Failed to apply board operation.' });
        }
      },
    );

    // Handle live cursor movement
    socket.on('cursor:move', (rawCursor: unknown) => {
      const parsed = cursorMoveSchema.safeParse(rawCursor);
      if (!parsed.success || parsed.data.roomId !== data.roomId) return;

      socket.to(roomChannel).emit('cursor:update', {
        participantId: data.participantId,
        displayName: data.displayName,
        color: data.color,
        x: parsed.data.x,
        y: parsed.data.y,
        tool: parsed.data.tool,
        updatedAt: Date.now(),
      });
    });

    // Ephemeral emoji reactions (never persisted to board state)
    let lastReactionAt = 0;
    socket.on('reaction:send', (rawReaction: unknown) => {
      const now = Date.now();
      if (now - lastReactionAt < 200) return; // lightweight anti-spam throttle
      const parsed = reactionSendSchema.safeParse(rawReaction);
      if (!parsed.success || parsed.data.roomId !== data.roomId) return;
      lastReactionAt = now;

      io.to(roomChannel).emit('reaction:broadcast', {
        id: `rx_${crypto.randomUUID().slice(0, 10)}`,
        roomId: data.roomId,
        participantId: data.participantId,
        displayName: data.displayName,
        color: data.color,
        emoji: parsed.data.emoji,
        x: parsed.data.x,
        y: parsed.data.y,
        createdAt: now,
      });
    });

    // Explicit snapshot resync on demand (e.g. reconnect recovery)
    socket.on('room:sync', async () => {
      const latest = await getRoomSnapshot(data.roomId);
      if (latest) {
        socket.emit('room:snapshot', latest);
      }
    });

    socket.on('disconnect', async () => {
      try {
        // Only mark offline if this participant has no other active sockets in the room
        const socketsInRoom = await io.in(roomChannel).fetchSockets();
        const stillConnected = socketsInRoom.some(
          (s) => (s.data as SocketData)?.participantId === data.participantId,
        );

        if (!stillConnected) {
          await prisma.participant.update({
            where: { id: data.participantId },
            data: { isOnline: false, lastSeenAt: new Date() },
          });

          const participants = await prisma.participant.findMany({
            where: { roomId: data.roomId },
            orderBy: { joinedAt: 'asc' },
          });

          io.to(roomChannel).emit(
            'room:participants',
            participants.map(serializeParticipant),
          );
          io.to(roomChannel).emit('cursor:remove', {
            participantId: data.participantId,
          });
        }
      } catch (err) {
        console.error('[Socket Disconnect Error]:', err);
      }
    });
  });
}
