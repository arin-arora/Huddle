import { Router } from 'express';
import crypto from 'crypto';
import {
  boardOperationSchema,
  createRoomRequestSchema,
  joinRoomRequestSchema,
  MAX_ROOM_PARTICIPANTS,
  PARTICIPANT_COLORS,
  type BoardOperationMessage,
} from '@huddle/shared';
import { prisma } from '../db/prisma';
import { env } from '../config/env';
import {
  generateInviteCode,
  hashInviteToken,
  signSessionToken,
} from '../utils/security';
import { roomEntryLimiter } from '../middleware/rateLimit';
import { requireRoomAuth, type AuthenticatedRequest } from '../middleware/auth';
import {
  applyAndPersistOperation,
  getRoomSnapshot,
  serializeParticipant,
} from '../services/roomState';

export const roomsRouter = Router();

// Create a new room (with host user + unguessable invite token)
roomsRouter.post('/', roomEntryLimiter, async (req, res) => {
  const parsed = createRoomRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: parsed.error.errors[0]?.message || 'Invalid room details.',
    });
    return;
  }

  const { displayName, roomName, theme } = parsed.data;
  const inviteCode = generateInviteCode();
  const inviteTokenHash = hashInviteToken(inviteCode);
  const guestSessionId = `gs_${crypto.randomBytes(12).toString('hex')}`;

  try {
    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { displayName },
      });

      const room = await tx.room.create({
        data: {
          name: roomName,
          ownerId: user.id,
          inviteTokenHash,
          theme,
          maxParticipants: MAX_ROOM_PARTICIPANTS,
        },
      });

      const participant = await tx.participant.create({
        data: {
          roomId: room.id,
          userId: user.id,
          guestSessionId,
          displayName,
          role: 'host',
          color: PARTICIPANT_COLORS[0],
          isOnline: true,
        },
      });

      return { room, participant };
    });

    const sessionToken = signSessionToken({
      participantId: created.participant.id,
      roomId: created.room.id,
      guestSessionId,
      role: 'host',
    });

    const requestOrigin =
      typeof req.headers.origin === 'string' ? req.headers.origin.replace(/\/+$/, '') : '';
    const publicClientBase =
      requestOrigin && env.clientOrigins.includes(requestOrigin) ? requestOrigin : env.clientUrl;
    const inviteUrl = `${publicClientBase}/join?code=${encodeURIComponent(inviteCode)}`;

    res.status(201).json({
      room: {
        id: created.room.id,
        name: created.room.name,
        theme: created.room.theme,
        maxParticipants: created.room.maxParticipants,
        participantCount: 1,
        onlineCount: 1,
        createdAt: created.room.createdAt.toISOString(),
      },
      participant: serializeParticipant(created.participant),
      inviteCode,
      inviteUrl,
      guestSessionId,
      sessionToken,
    });
  } catch (err) {
    console.error('[Create Room Error]:', err);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Could not create room.' });
  }
});

// Preview room name, theme, and availability from invite code
roomsRouter.get('/preview', roomEntryLimiter, async (req, res) => {
  const rawCode = String(req.query.code || '').trim();
  if (!rawCode || rawCode.length < 6) {
    res.status(400).json({ error: 'INVALID_CODE', message: 'Please enter a valid invitation code.' });
    return;
  }

  const inviteTokenHash = hashInviteToken(rawCode);
  const room = await prisma.room.findUnique({
    where: { inviteTokenHash },
    include: {
      participants: { select: { id: true, isOnline: true } },
    },
  });

  if (!room) {
    res.status(404).json({
      error: 'ROOM_NOT_FOUND',
      message: 'We could not find a Huddle with that invitation code.',
    });
    return;
  }

  res.json({
    room: {
      id: room.id,
      name: room.name,
      theme: room.theme,
      maxParticipants: room.maxParticipants,
      participantCount: room.participants.length,
      onlineCount: room.participants.filter((p) => p.isOnline).length,
      isFull: room.participants.length >= room.maxParticipants,
    },
  });
});

// Join a room with invite code & display name (enforces max 6 participants server-side)
roomsRouter.post('/join', roomEntryLimiter, async (req, res) => {
  const parsed = joinRoomRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: parsed.error.errors[0]?.message || 'Invalid join details.',
    });
    return;
  }

  const { displayName, inviteCode, guestSessionId: incomingSessionId } = parsed.data;
  const inviteTokenHash = hashInviteToken(inviteCode);
  const guestSessionId = incomingSessionId || `gs_${crypto.randomBytes(12).toString('hex')}`;

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const room = await tx.room.findUnique({
        where: { inviteTokenHash },
        include: { participants: { orderBy: { joinedAt: 'asc' } } },
      });

      if (!room) {
        return { status: 404 as const, error: 'ROOM_NOT_FOUND', message: 'Invalid or expired invitation code.' };
      }

      // Allow returning guest to reconnect into their existing seat
      const existing = room.participants.find((p) => p.guestSessionId === guestSessionId);
      if (existing) {
        const updated = await tx.participant.update({
          where: { id: existing.id },
          data: { displayName, isOnline: true, lastSeenAt: new Date() },
        });
        return { status: 200 as const, room, participant: updated, count: room.participants.length };
      }

      // Strict server-side capacity check (maximum 6 participants including host)
      if (room.participants.length >= room.maxParticipants) {
        return {
          status: 403 as const,
          error: 'ROOM_FULL',
          message:
            'This Huddle is full! Rooms hold up to 6 people (including the host) so things stay cozy.',
        };
      }

      const assignedColor =
        PARTICIPANT_COLORS[room.participants.length % PARTICIPANT_COLORS.length];

      const participant = await tx.participant.create({
        data: {
          roomId: room.id,
          guestSessionId,
          displayName,
          role: 'guest',
          color: assignedColor,
          isOnline: true,
        },
      });

      return {
        status: 200 as const,
        room,
        participant,
        count: room.participants.length + 1,
      };
    });

    if (outcome.status !== 200) {
      res.status(outcome.status).json({ error: outcome.error, message: outcome.message });
      return;
    }

    const sessionToken = signSessionToken({
      participantId: outcome.participant.id,
      roomId: outcome.room.id,
      guestSessionId,
      role: outcome.participant.role === 'host' ? 'host' : 'guest',
    });

    res.json({
      room: {
        id: outcome.room.id,
        name: outcome.room.name,
        theme: outcome.room.theme,
        maxParticipants: outcome.room.maxParticipants,
        participantCount: outcome.count,
        onlineCount: outcome.count,
        createdAt: outcome.room.createdAt.toISOString(),
      },
      participant: serializeParticipant(outcome.participant),
      guestSessionId,
      sessionToken,
    });
  } catch (err) {
    console.error('[Join Room Error]:', err);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Could not join room.' });
  }
});

// Get full board snapshot (authenticated to room)
roomsRouter.get('/:roomId/snapshot', requireRoomAuth, async (req: AuthenticatedRequest, res) => {
  const roomId = String(req.params.roomId);
  const snapshot = await getRoomSnapshot(roomId);
  if (!snapshot) {
    res.status(404).json({ error: 'ROOM_NOT_FOUND', message: 'Room not found.' });
    return;
  }
  res.json(snapshot);
});

// Persist one or more board operations over HTTP (fallback/flush alongside Socket.IO)
roomsRouter.post('/:roomId/operations', requireRoomAuth, async (req: AuthenticatedRequest, res) => {
  const roomId = String(req.params.roomId);
  const participantId = req.session!.participantId;
  const rawList: unknown[] = Array.isArray(req.body?.operations)
    ? req.body.operations
    : req.body
    ? [req.body]
    : [];

  if (rawList.length === 0 || rawList.length > 100) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid operations batch.' });
    return;
  }

  const io = req.app.get('io');
  const results: Array<{ operationId: string; sequenceNumber: number; duplicate: boolean }> = [];

  for (const rawOp of rawList) {
    const parsed = boardOperationSchema.safeParse(rawOp);
    if (!parsed.success) {
      res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid board operation payload.' });
      return;
    }
    const op = parsed.data as BoardOperationMessage;
    if (op.roomId !== roomId || op.actorId !== participantId) {
      res.status(403).json({ error: 'FORBIDDEN', message: 'Unauthorized operation for this room.' });
      return;
    }

    const result = await applyAndPersistOperation(op);
    results.push({
      operationId: op.operationId,
      sequenceNumber: result.sequenceNumber,
      duplicate: result.duplicate,
    });

    if (!result.duplicate && io) {
      io.to(`room:${roomId}`).emit('board:operation:accepted', {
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
    }
  }

  res.json({ ok: true, results });
});

// Explicit save / snapshot confirmation endpoint
roomsRouter.post('/:roomId/save', requireRoomAuth, async (req: AuthenticatedRequest, res) => {
  const roomId = String(req.params.roomId);
  const room = await prisma.room.update({
    where: { id: roomId },
    data: { updatedAt: new Date() },
    select: { id: true, updatedAt: true, latestSequence: true },
  });
  res.json({
    saved: true,
    roomId: room.id,
    latestSequence: room.latestSequence,
    savedAt: room.updatedAt.toISOString(),
  });
});

// Explicit room leave (frees seat for guests; marks host offline)
roomsRouter.post('/:roomId/leave', requireRoomAuth, async (req: AuthenticatedRequest, res) => {
  const roomId = String(req.params.roomId);
  const participantId = req.session!.participantId;

  const participant = await prisma.participant.findUnique({
    where: { id: participantId },
    select: { id: true, roomId: true, role: true },
  });

  if (participant && participant.roomId === roomId) {
    if (participant.role === 'guest') {
      await prisma.participant.delete({ where: { id: participant.id } });
    } else {
      await prisma.participant.update({
        where: { id: participant.id },
        data: { isOnline: false, lastSeenAt: new Date() },
      });
    }

    const io = req.app.get('io');
    if (io) {
      const updatedParticipants = await prisma.participant.findMany({
        where: { roomId },
        orderBy: { joinedAt: 'asc' },
      });
      io.to(`room:${roomId}`).emit(
        'room:participants',
        updatedParticipants.map(serializeParticipant),
      );
      io.to(`room:${roomId}`).emit('cursor:remove', { participantId });
    }
  }

  res.json({ left: true });
});
