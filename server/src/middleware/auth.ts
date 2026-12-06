import type { Request, Response, NextFunction } from 'express';
import { verifySessionToken, type RoomSessionClaims } from '../utils/security';
import { prisma } from '../db/prisma';

export interface AuthenticatedRequest extends Request {
  session?: RoomSessionClaims;
}

export async function requireRoomAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  if (!token) {
    res.status(401).json({ error: 'UNAUTHORIZED', message: 'Missing room session token.' });
    return;
  }

  const claims = verifySessionToken(token);
  if (!claims) {
    res.status(401).json({ error: 'INVALID_TOKEN', message: 'Your room session expired or is invalid.' });
    return;
  }

  const targetRoomId = req.params.roomId;
  if (targetRoomId && claims.roomId !== targetRoomId) {
    res.status(403).json({ error: 'FORBIDDEN', message: 'You do not have access to this room.' });
    return;
  }

  const participant = await prisma.participant.findUnique({
    where: { id: claims.participantId },
    select: { id: true, roomId: true },
  });

  if (!participant || participant.roomId !== claims.roomId) {
    res.status(403).json({ error: 'FORBIDDEN', message: 'Participant is not registered in this room.' });
    return;
  }

  req.session = claims;
  next();
}
