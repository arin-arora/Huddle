import crypto from 'crypto';
import { env } from '../config/env';

export function generateInviteCode(): string {
  // 16 random bytes => 22 URL-safe chars; unguessable 128-bit entropy
  return `hud_${crypto.randomBytes(12).toString('base64url')}`;
}

export function hashInviteToken(rawToken: string): string {
  return crypto
    .createHmac('sha256', env.inviteSecret)
    .update(rawToken.trim())
    .digest('hex');
}

export interface RoomSessionClaims {
  participantId: string;
  roomId: string;
  guestSessionId: string;
  role: 'host' | 'guest';
  iat: number;
  exp: number;
}

export function signSessionToken(claims: Omit<RoomSessionClaims, 'iat' | 'exp'>): string {
  const now = Math.floor(Date.now() / 1000);
  const full: RoomSessionClaims = {
    ...claims,
    iat: now,
    exp: now + 60 * 60 * 24 * 14, // 14 days
  };
  const payload = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', env.inviteSecret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): RoomSessionClaims | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', env.inviteSecret)
      .update(payload)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as RoomSessionClaims;
    if (!decoded.participantId || !decoded.roomId || !decoded.exp) return null;
    if (decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}
