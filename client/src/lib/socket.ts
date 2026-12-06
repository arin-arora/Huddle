import { io, type Socket } from 'socket.io-client';
import type {
  BoardObject,
  BoardOperationMessage,
  CursorPresence,
  EmojiReactionEvent,
  ParticipantInfo,
  RoomSnapshot,
  RoomThemeId,
  ToolType,
} from '@huddle/shared';
import { createId, useBoardStore } from '../store/boardStore';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const SOCKET_URL =
  (import.meta.env.VITE_SOCKET_URL || API_BASE || '').replace(/\/+$/, '') || undefined;

export interface AcceptedOperationBroadcast {
  operationId: string;
  roomId: string;
  type: 'OBJECT_ADD' | 'OBJECT_UPDATE' | 'OBJECT_DELETE' | 'BOARD_CLEAR' | 'THEME_CHANGE';
  actorId: string;
  sequenceNumber: number;
  appliedObject?: BoardObject;
  deletedObjectId?: string;
  cleared?: boolean;
  theme?: RoomThemeId;
}

export class HuddleSocketClient {
  private socket: Socket | null = null;
  private roomId: string;
  private participantId: string;
  private sessionToken = '';
  private lastCursorEmit = 0;
  private pendingOpsByOpId = new Map<string, string>();
  private pendingCountByObjId = new Map<string, number>();
  private pendingQueue = new Map<string, BoardOperationMessage>();

  constructor(roomId: string, participantId: string) {
    this.roomId = roomId;
    this.participantId = participantId;
  }

  private persistPendingMirror() {
    const key = `huddle-pending:${this.roomId}`;
    try {
      if (this.pendingQueue.size === 0) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(Array.from(this.pendingQueue.values())));
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  private markPendingStart(op: BoardOperationMessage) {
    this.pendingQueue.set(op.operationId, op);
    this.persistPendingMirror();
    const p = op.payload as { id?: string; object?: { id?: string } } | null;
    const objectId = p?.id ?? p?.object?.id ?? null;
    if (!objectId) return;
    this.pendingOpsByOpId.set(op.operationId, objectId);
    this.pendingCountByObjId.set(objectId, (this.pendingCountByObjId.get(objectId) ?? 0) + 1);
  }

  private markPendingDone(operationId: string): string | null {
    this.pendingQueue.delete(operationId);
    this.persistPendingMirror();
    const objectId = this.pendingOpsByOpId.get(operationId) ?? null;
    if (!objectId) return null;
    this.pendingOpsByOpId.delete(operationId);
    const next = Math.max(0, (this.pendingCountByObjId.get(objectId) ?? 1) - 1);
    if (next === 0) {
      this.pendingCountByObjId.delete(objectId);
    } else {
      this.pendingCountByObjId.set(objectId, next);
    }
    return objectId;
  }

  async flushPending(keepalive = false): Promise<void> {
    if (this.pendingQueue.size === 0 || !this.sessionToken) return;
    const batch = Array.from(this.pendingQueue.values());
    try {
      const res = await fetch(`${API_BASE}/api/rooms/${this.roomId}/operations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.sessionToken}`,
        },
        body: JSON.stringify({ operations: batch }),
        keepalive,
      });
      if (res.ok) {
        const data = (await res.json()) as {
          results?: Array<{ operationId: string; sequenceNumber: number }>;
        };
        let maxSeq = 0;
        for (const op of batch) {
          this.markPendingDone(op.operationId);
        }
        for (const r of data.results ?? []) {
          if (r.sequenceNumber > maxSeq) maxSeq = r.sequenceNumber;
        }
        if (maxSeq > 0) {
          useBoardStore.getState().setLatestSequence(maxSeq);
        }
      }
    } catch {
      // Keep un-flushed operations queued for next reconnect/retry
    }
  }

  connect(sessionToken: string) {
    this.sessionToken = sessionToken;
    const store = useBoardStore.getState();
    store.setConnectionStatus('connecting');

    const socket = io(SOCKET_URL as string, {
      auth: { sessionToken },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 800,
      reconnectionDelayMax: 5000,
    });

    this.socket = socket;

    socket.on('connect', () => {
      useBoardStore.getState().setConnectionStatus('connected');
      void this.flushPending(false);
    });

    socket.on('reconnect_attempt', () => {
      useBoardStore.getState().setConnectionStatus('reconnecting');
    });

    socket.on('disconnect', () => {
      useBoardStore.getState().setConnectionStatus('reconnecting');
    });

    socket.on('room:snapshot', (snapshot: RoomSnapshot) => {
      const pendingOps = Array.from(this.pendingQueue.values());
      useBoardStore.getState().reconcileRoomSnapshot(snapshot, pendingOps);
    });

    socket.on('room:participants', (participants: ParticipantInfo[]) => {
      useBoardStore.getState().setParticipants(participants);
    });

    socket.on('board:operation:accepted', (event: AcceptedOperationBroadcast) => {
      const state = useBoardStore.getState();
      state.setLatestSequence(event.sequenceNumber);

      // For our own operations, settle pending counter and never clobber newer local edits/transforms
      if (event.actorId === this.participantId) {
        const objId = this.markPendingDone(event.operationId);
        const settledId = objId ?? event.appliedObject?.id ?? null;
        if (
          event.type === 'OBJECT_UPDATE' &&
          event.appliedObject &&
          settledId &&
          !this.pendingCountByObjId.has(settledId)
        ) {
          state.applyRemoteUpdate(
            event.appliedObject.id,
            { version: event.appliedObject.version },
            event.appliedObject.version,
          );
        }
        return;
      }

      if (event.type === 'OBJECT_ADD' && event.appliedObject) {
        state.applyRemoteAdd(event.appliedObject);
      } else if (event.type === 'OBJECT_UPDATE' && event.appliedObject) {
        if (!this.pendingCountByObjId.has(event.appliedObject.id)) {
          state.applyRemoteUpdate(
            event.appliedObject.id,
            event.appliedObject,
            event.appliedObject.version,
          );
        }
      } else if (event.type === 'OBJECT_DELETE' && event.deletedObjectId) {
        state.applyRemoteDelete(event.deletedObjectId);
      } else if (event.type === 'BOARD_CLEAR') {
        state.applyRemoteClear();
      } else if (event.type === 'THEME_CHANGE' && event.theme) {
        state.applyRemoteTheme(event.theme);
      }
    });

    socket.on('cursor:update', (cursor: CursorPresence) => {
      useBoardStore.getState().upsertCursor(cursor);
    });

    socket.on('cursor:remove', (data: { participantId: string }) => {
      useBoardStore.getState().removeCursor(data.participantId);
    });

    socket.on('reaction:broadcast', (reaction: EmojiReactionEvent) => {
      useBoardStore.getState().addReaction(reaction);
    });
  }

  emitOperation(type: string, payload: unknown) {
    const operationId = createId('op');
    const op = {
      operationId,
      roomId: this.roomId,
      type,
      payload,
      actorId: this.participantId,
    } as BoardOperationMessage;

    this.markPendingStart(op);

    // If socket is not actively connected, persist directly via HTTP so refresh never drops edits
    if (!this.socket || !this.socket.connected) {
      void this.flushPending(true);
      return;
    }

    this.socket.emit(
      'board:operation',
      op,
      (ack: { ok: boolean; error?: string; sequenceNumber?: number }) => {
        if (ack?.ok) {
          this.markPendingDone(operationId);
          if (ack.sequenceNumber) {
            useBoardStore.getState().setLatestSequence(ack.sequenceNumber);
          }
        } else {
          // Retry persistence via HTTP if Socket.IO failed or returned an error
          void this.flushPending(false);
        }
      },
    );
  }

  emitCursor(x: number, y: number, tool: ToolType) {
    if (!this.socket || !this.socket.connected) return;
    const now = Date.now();
    if (now - this.lastCursorEmit < 38) return;
    this.lastCursorEmit = now;

    this.socket.emit('cursor:move', {
      roomId: this.roomId,
      x,
      y,
      tool,
    });
  }

  emitReaction(emoji: string, x?: number, y?: number) {
    if (!this.socket || !this.socket.connected) return;
    this.socket.emit('reaction:send', {
      roomId: this.roomId,
      emoji,
      x,
      y,
    });
  }

  requestResync() {
    this.socket?.emit('room:sync');
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}
