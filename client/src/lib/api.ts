import type {
  ParticipantInfo,
  RoomSnapshot,
  RoomSummary,
  RoomThemeId,
} from '@huddle/shared';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export interface RoomSessionRecord {
  roomId: string;
  sessionToken: string;
  guestSessionId: string;
  participant: ParticipantInfo;
  inviteCode?: string;
  inviteUrl?: string;
}

export interface CreateRoomResponse {
  room: RoomSummary;
  participant: ParticipantInfo;
  inviteCode: string;
  inviteUrl: string;
  guestSessionId: string;
  sessionToken: string;
}

export interface PreviewRoomResponse {
  room: {
    id: string;
    name: string;
    theme: RoomThemeId;
    maxParticipants: number;
    participantCount: number;
    onlineCount: number;
    isFull: boolean;
  };
}

export interface JoinRoomResponse {
  room: RoomSummary;
  participant: ParticipantInfo;
  guestSessionId: string;
  sessionToken: string;
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      res.status,
      data.error || 'REQUEST_FAILED',
      data.message || 'Something went wrong. Please try again.',
    );
  }
  return data as T;
}

export function saveRoomSession(session: RoomSessionRecord) {
  localStorage.setItem(`huddle-session:${session.roomId}`, JSON.stringify(session));
  localStorage.setItem('huddle-guest-id', session.guestSessionId);
  localStorage.setItem('huddle-display-name', session.participant.displayName);
}

export function loadRoomSession(roomId: string): RoomSessionRecord | null {
  try {
    const raw = localStorage.getItem(`huddle-session:${roomId}`);
    if (!raw) return null;
    return JSON.parse(raw) as RoomSessionRecord;
  } catch {
    return null;
  }
}

export function getSavedGuestId(): string | undefined {
  return localStorage.getItem('huddle-guest-id') || undefined;
}

export function getSavedDisplayName(): string {
  return localStorage.getItem('huddle-display-name') || '';
}

export async function createRoom(input: {
  displayName: string;
  roomName: string;
  theme: RoomThemeId;
}): Promise<CreateRoomResponse> {
  return requestJson<CreateRoomResponse>('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

export async function previewRoom(code: string): Promise<PreviewRoomResponse> {
  return requestJson<PreviewRoomResponse>(
    `/api/rooms/preview?code=${encodeURIComponent(code.trim())}`,
  );
}

export async function joinRoom(input: {
  displayName: string;
  inviteCode: string;
  guestSessionId?: string;
}): Promise<JoinRoomResponse> {
  return requestJson<JoinRoomResponse>('/api/rooms/join', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

export async function fetchRoomSnapshot(
  roomId: string,
  sessionToken: string,
): Promise<RoomSnapshot> {
  return requestJson<RoomSnapshot>(`/api/rooms/${roomId}/snapshot`, {
    headers: { Authorization: `Bearer ${sessionToken}` },
  });
}

export async function saveBoardCheckpoint(
  roomId: string,
  sessionToken: string,
): Promise<{ saved: boolean; savedAt: string }> {
  return requestJson(`/api/rooms/${roomId}/save`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${sessionToken}` },
  });
}

export async function leaveRoom(roomId: string, sessionToken: string): Promise<void> {
  await requestJson(`/api/rooms/${roomId}/leave`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${sessionToken}` },
  });
  localStorage.removeItem(`huddle-session:${roomId}`);
  localStorage.removeItem(`huddle-pending:${roomId}`);
}

export async function flushStoredPendingOperations(
  roomId: string,
  sessionToken: string,
): Promise<void> {
  const storageKey = `huddle-pending:${roomId}`;
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return;
    const ops = JSON.parse(raw) as unknown[];
    if (!Array.isArray(ops) || ops.length === 0) {
      localStorage.removeItem(storageKey);
      return;
    }
    const res = await fetch(`${API_BASE}/api/rooms/${roomId}/operations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${sessionToken}`,
      },
      body: JSON.stringify({ operations: ops }),
    });
    if (res.ok || res.status === 400 || res.status === 403) {
      localStorage.removeItem(storageKey);
    }
  } catch {
    // Keep stored operations if offline so Socket.IO reconnect can retry
  }
}

export async function uploadBoardImage(
  file: File,
  sessionToken: string,
): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);
  const res = await fetch(`${API_BASE}/api/uploads`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${sessionToken}` },
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, data.error || 'UPLOAD_FAILED', data.message || 'Upload failed.');
  }
  return `${API_BASE}${data.url}`;
}
