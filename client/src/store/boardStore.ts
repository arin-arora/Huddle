import { create } from 'zustand';
import {
  ROOM_THEME_CONFIGS,
  STICKY_COLORS,
  type BoardObject,
  type BoardOperationMessage,
  type CursorPresence,
  type EmojiReactionEvent,
  type ParticipantInfo,
  type RoomSnapshot,
  type RoomThemeId,
  type StickerMetadata,
  type ToolType,
} from '@huddle/shared';

export interface HistoryCommand {
  undo: () => void;
  redo: () => void;
}

interface BoardStoreState {
  roomId: string | null;
  roomName: string;
  roomTheme: RoomThemeId;
  inviteUrl: string | null;
  inviteCode: string | null;
  currentParticipantId: string;
  currentParticipantName: string;
  participants: ParticipantInfo[];
  cursors: Record<string, CursorPresence>;
  activeReactions: EmojiReactionEvent[];
  pendingSticker: StickerMetadata | null;
  latestSequence: number;
  connectionStatus: 'offline' | 'connecting' | 'connected' | 'reconnecting';
  lastSavedAt: string | null;

  objects: BoardObject[];
  selectedId: string | null;
  editingObjectId: string | null;
  editingDraft: string;
  editingOriginalText: string;
  editingIsNew: boolean;
  activeTool: ToolType;

  // Tool styling defaults
  strokeColor: string;
  strokeWidth: number;
  fillColor: string;
  stickyColor: string;
  stickyFont: string;
  stickyFontSize: number;
  textColor: string;
  textFontSize: number;

  // Viewport
  stageScale: number;
  stagePos: { x: number; y: number };

  // Undo/Redo snapshots of objects array
  past: BoardObject[][];
  future: BoardObject[][];

  // Operation emitter callback (hooked up by Socket.IO client in Phase 4)
  onEmitOperation: ((type: string, payload: unknown) => void) | null;
  setOnEmitOperation: (fn: ((type: string, payload: unknown) => void) | null) => void;

  // Actions
  initRoomState: (data: {
    roomId: string;
    roomName: string;
    roomTheme: RoomThemeId;
    participants: ParticipantInfo[];
    objects: BoardObject[];
    latestSequence: number;
    currentParticipantId: string;
    currentParticipantName: string;
    inviteUrl?: string | null;
    inviteCode?: string | null;
  }) => void;
  reconcileRoomSnapshot: (snapshot: RoomSnapshot, pendingOps?: BoardOperationMessage[]) => void;
  setConnectionStatus: (status: BoardStoreState['connectionStatus']) => void;
  setParticipants: (participants: ParticipantInfo[]) => void;
  upsertCursor: (cursor: CursorPresence) => void;
  removeCursor: (participantId: string) => void;
  addReaction: (reaction: EmojiReactionEvent) => void;
  removeReaction: (reactionId: string) => void;
  setPendingSticker: (sticker: StickerMetadata | null) => void;
  setLatestSequence: (seq: number) => void;
  setLastSavedAt: (iso: string) => void;

  setActiveTool: (tool: ToolType) => void;
  setSelectedId: (id: string | null) => void;
  setEditingObjectId: (id: string | null, isNew?: boolean) => void;
  setEditingDraft: (draft: string) => void;
  commitEditing: () => void;
  cancelEditing: () => void;
  setStrokeColor: (color: string) => void;
  setStrokeWidth: (width: number) => void;
  setFillColor: (color: string) => void;
  setStickyColor: (color: string) => void;
  setStickyFont: (font: string) => void;
  setStickyFontSize: (size: number) => void;
  setTextColor: (color: string) => void;
  setTextFontSize: (size: number) => void;
  setStageTransform: (scale: number, pos: { x: number; y: number }) => void;

  // Local + emitted board mutations
  addObject: (obj: BoardObject, recordHistory?: boolean, emit?: boolean) => void;
  updateObject: (
    id: string,
    changes: Partial<BoardObject>,
    recordHistory?: boolean,
    emit?: boolean,
  ) => void;
  deleteObject: (id: string, recordHistory?: boolean, emit?: boolean) => void;
  duplicateObject: (id: string) => void;
  clearBoard: (emit?: boolean) => void;
  setRoomTheme: (theme: RoomThemeId, emit?: boolean) => void;

  // Remote state application (no history push, no re-emit)
  applyRemoteAdd: (obj: BoardObject) => void;
  applyRemoteUpdate: (id: string, changes: Partial<BoardObject>, newVersion: number) => void;
  applyRemoteDelete: (id: string) => void;
  applyRemoteClear: () => void;
  applyRemoteTheme: (theme: RoomThemeId) => void;

  // History
  pushHistorySnapshot: (snapshot?: BoardObject[]) => void;
  undo: () => void;
  redo: () => void;
}

export function createId(prefix = 'obj'): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 12)}`;
}

export const useBoardStore = create<BoardStoreState>((set, get) => ({
  roomId: null,
  roomName: 'My Huddle Board',
  roomTheme: 'scrapbook',
  inviteUrl: null,
  inviteCode: null,
  currentParticipantId: 'local_user',
  currentParticipantName: 'You',
  participants: [],
  cursors: {},
  activeReactions: [],
  pendingSticker: null,
  latestSequence: 0,
  connectionStatus: 'offline',
  lastSavedAt: null,

  objects: [],
  selectedId: null,
  editingObjectId: null,
  editingDraft: '',
  editingOriginalText: '',
  editingIsNew: false,
  activeTool: 'select',

  strokeColor: '#24553C',
  strokeWidth: 4,
  fillColor: 'rgba(195, 225, 205, 0.45)',
  stickyColor: STICKY_COLORS[0].hex,
  stickyFont: 'Caveat',
  stickyFontSize: 22,
  textColor: '#26372C',
  textFontSize: 22,

  stageScale: 1,
  stagePos: { x: 0, y: 0 },

  past: [],
  future: [],

  onEmitOperation: null,
  setOnEmitOperation: (fn) => set({ onEmitOperation: fn }),

  initRoomState: (data) => {
    const themeCfg = ROOM_THEME_CONFIGS[data.roomTheme] ?? ROOM_THEME_CONFIGS.scrapbook;
    set({
      roomId: data.roomId,
      roomName: data.roomName,
      roomTheme: data.roomTheme,
      participants: data.participants,
      objects: data.objects,
      latestSequence: data.latestSequence,
      currentParticipantId: data.currentParticipantId,
      currentParticipantName: data.currentParticipantName,
      inviteUrl: data.inviteUrl ?? null,
      inviteCode: data.inviteCode ?? null,
      strokeColor: themeCfg.defaultStroke,
      textColor: themeCfg.defaultTextColor,
      stickyColor: themeCfg.defaultStickyBg,
      stickyFont: themeCfg.defaultStickyFont,
      activeTool: 'select',
      selectedId: null,
      editingObjectId: null,
      editingDraft: '',
      editingOriginalText: '',
      editingIsNew: false,
      past: [],
      future: [],
    });
  },

  reconcileRoomSnapshot: (snapshot, pendingOps = []) => {
    set((state) => {
      // Never wipe un-acknowledged local mutations when socket reconnects
      let mergedObjects = [...snapshot.objects];
      let nextTheme = snapshot.room.theme;

      for (const op of pendingOps) {
        if (op.type === 'OBJECT_ADD') {
          const obj = (op.payload as { object: BoardObject }).object;
          if (!mergedObjects.some((o) => o.id === obj.id)) {
            mergedObjects.push(obj);
          }
        } else if (op.type === 'OBJECT_UPDATE') {
          const { id, changes } = op.payload as { id: string; changes: Partial<BoardObject> };
          mergedObjects = mergedObjects.map((o) =>
            o.id === id ? ({ ...o, ...changes } as BoardObject) : o,
          );
        } else if (op.type === 'OBJECT_DELETE') {
          const { id } = op.payload as { id: string };
          mergedObjects = mergedObjects.filter((o) => o.id !== id);
        } else if (op.type === 'BOARD_CLEAR') {
          mergedObjects = [];
        } else if (op.type === 'THEME_CHANGE') {
          nextTheme = (op.payload as { theme: RoomThemeId }).theme;
        }
      }

      const stillSelected =
        state.selectedId && mergedObjects.some((o) => o.id === state.selectedId)
          ? state.selectedId
          : null;
      const stillEditing =
        state.editingObjectId && mergedObjects.some((o) => o.id === state.editingObjectId)
          ? state.editingObjectId
          : null;

      return {
        roomName: snapshot.room.name,
        roomTheme: nextTheme,
        participants: snapshot.participants,
        objects: mergedObjects,
        latestSequence: Math.max(state.latestSequence, snapshot.latestSequence),
        selectedId: stillSelected,
        editingObjectId: stillEditing,
      };
    });
  },

  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
  setParticipants: (participants) => set({ participants }),
  upsertCursor: (cursor) =>
    set((state) => ({
      cursors: { ...state.cursors, [cursor.participantId]: cursor },
    })),
  removeCursor: (participantId) =>
    set((state) => {
      const next = { ...state.cursors };
      delete next[participantId];
      return { cursors: next };
    }),
  addReaction: (reaction) => {
    set((state) => ({
      activeReactions: [...state.activeReactions.slice(-15), reaction],
    }));
    setTimeout(() => {
      get().removeReaction(reaction.id);
    }, 2500);
  },
  removeReaction: (reactionId) =>
    set((state) => ({
      activeReactions: state.activeReactions.filter((r) => r.id !== reactionId),
    })),
  setPendingSticker: (pendingSticker) => set({ pendingSticker }),
  setLatestSequence: (latestSequence) => set({ latestSequence }),
  setLastSavedAt: (lastSavedAt) => set({ lastSavedAt }),

  setActiveTool: (activeTool) => {
    if (get().editingObjectId) {
      get().commitEditing();
    }
    set((state) => ({
      activeTool,
      selectedId: activeTool === 'select' ? state.selectedId : null,
    }));
  },
  setSelectedId: (selectedId) => set({ selectedId }),
  setEditingObjectId: (editingObjectId, isNew = false) => {
    if (editingObjectId && get().editingObjectId && get().editingObjectId !== editingObjectId) {
      get().commitEditing();
    }
    if (!editingObjectId) {
      set({
        editingObjectId: null,
        editingDraft: '',
        editingOriginalText: '',
        editingIsNew: false,
      });
      return;
    }
    const target = get().objects.find((o) => o.id === editingObjectId);
    if (!target || (target.type !== 'sticky' && target.type !== 'text')) {
      set({
        editingObjectId: null,
        editingDraft: '',
        editingOriginalText: '',
        editingIsNew: false,
      });
      return;
    }
    const cleaned = target.text === 'Double-tap to write...' ? '' : target.text;
    set({
      editingObjectId,
      editingDraft: cleaned,
      editingOriginalText: target.text,
      editingIsNew: Boolean(isNew),
      selectedId: editingObjectId,
    });
  },
  setEditingDraft: (editingDraft) => set({ editingDraft }),
  commitEditing: () => {
    const {
      editingObjectId,
      editingDraft,
      editingOriginalText,
      editingIsNew,
      objects,
      updateObject,
      deleteObject,
    } = get();
    if (!editingObjectId) return;
    const current = objects.find((o) => o.id === editingObjectId);
    set({
      editingObjectId: null,
      editingDraft: '',
      editingOriginalText: '',
      editingIsNew: false,
    });
    if (!current) return;

    if (current.type === 'text') {
      if (!editingDraft.trim()) {
        if (editingIsNew || !editingOriginalText.trim()) {
          deleteObject(current.id);
        }
        return;
      }
      if (editingDraft !== current.text) {
        updateObject(current.id, { text: editingDraft });
      }
    } else if (current.type === 'sticky') {
      if (editingDraft !== current.text) {
        updateObject(current.id, { text: editingDraft });
      }
    }
  },
  cancelEditing: () => {
    const { editingObjectId, editingOriginalText, editingIsNew, objects, deleteObject } = get();
    if (!editingObjectId) return;
    const current = objects.find((o) => o.id === editingObjectId);
    set({
      editingObjectId: null,
      editingDraft: '',
      editingOriginalText: '',
      editingIsNew: false,
    });
    if (current && editingIsNew && current.type === 'text' && !editingOriginalText.trim()) {
      deleteObject(current.id);
    }
  },
  setStrokeColor: (strokeColor) => set({ strokeColor }),
  setStrokeWidth: (strokeWidth) => set({ strokeWidth }),
  setFillColor: (fillColor) => set({ fillColor }),
  setStickyColor: (stickyColor) => set({ stickyColor }),
  setStickyFont: (stickyFont) => set({ stickyFont }),
  setStickyFontSize: (stickyFontSize) => set({ stickyFontSize }),
  setTextColor: (textColor) => set({ textColor }),
  setTextFontSize: (textFontSize) => set({ textFontSize }),
  setStageTransform: (stageScale, stagePos) => set({ stageScale, stagePos }),

  pushHistorySnapshot: (snapshot) => {
    const prev = snapshot ?? get().objects;
    set((state) => ({
      past: [...state.past.slice(-29), prev],
      future: [],
    }));
  },

  addObject: (obj, recordHistory = true, emit = true) => {
    const prev = get().objects;
    set((state) => ({
      objects: [...state.objects, obj],
      past: recordHistory ? [...state.past.slice(-29), prev] : state.past,
      future: recordHistory ? [] : state.future,
    }));
    if (emit) {
      get().onEmitOperation?.('OBJECT_ADD', { object: obj });
    }
  },

  updateObject: (id, changes, recordHistory = true, emit = true) => {
    const prev = get().objects;
    const existing = prev.find((o) => o.id === id);
    if (!existing) return;

    const baseVersion = existing.version;
    const updated: BoardObject = {
      ...existing,
      ...changes,
      version: baseVersion + 1,
      updatedAt: new Date().toISOString(),
    } as BoardObject;

    set((state) => ({
      objects: state.objects.map((o) => (o.id === id ? updated : o)),
      past: recordHistory ? [...state.past.slice(-29), prev] : state.past,
      future: recordHistory ? [] : state.future,
    }));

    if (emit) {
      get().onEmitOperation?.('OBJECT_UPDATE', {
        id,
        baseVersion,
        changes,
      });
    }
  },

  deleteObject: (id, recordHistory = true, emit = true) => {
    const prev = get().objects;
    if (!prev.some((o) => o.id === id)) return;
    set((state) => ({
      objects: state.objects.filter((o) => o.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
      editingObjectId: state.editingObjectId === id ? null : state.editingObjectId,
      past: recordHistory ? [...state.past.slice(-29), prev] : state.past,
      future: recordHistory ? [] : state.future,
    }));
    if (emit) {
      get().onEmitOperation?.('OBJECT_DELETE', { id });
    }
  },

  duplicateObject: (id) => {
    const { objects, currentParticipantId, addObject } = get();
    const target = objects.find((o) => o.id === id);
    if (!target) return;
    const maxZ = objects.reduce((acc, o) => Math.max(acc, o.zIndex), 0);
    const clone: BoardObject = {
      ...target,
      id: createId(target.type),
      x: target.x + 28,
      y: target.y + 28,
      zIndex: maxZ + 1,
      version: 1,
      createdBy: currentParticipantId,
      updatedAt: new Date().toISOString(),
    };
    addObject(clone, true, true);
    set({ selectedId: clone.id, activeTool: 'select' });
  },

  clearBoard: (emit = true) => {
    const prev = get().objects;
    if (prev.length === 0) return;
    set((state) => ({
      objects: [],
      selectedId: null,
      past: [...state.past.slice(-29), prev],
      future: [],
    }));
    if (emit) {
      get().onEmitOperation?.('BOARD_CLEAR', { reason: 'User cleared board' });
    }
  },

  setRoomTheme: (roomTheme, emit = true) => {
    const cfg = ROOM_THEME_CONFIGS[roomTheme];
    set({
      roomTheme,
      strokeColor: cfg.defaultStroke,
      textColor: cfg.defaultTextColor,
    });
    if (emit) {
      get().onEmitOperation?.('THEME_CHANGE', { theme: roomTheme });
    }
  },

  applyRemoteAdd: (obj) => {
    set((state) => {
      if (state.objects.some((o) => o.id === obj.id)) return state;
      return { objects: [...state.objects, obj] };
    });
  },

  applyRemoteUpdate: (id, changes, newVersion) => {
    set((state) => ({
      objects: state.objects.map((o) => {
        if (o.id !== id) return o;
        const safeChanges =
          state.editingObjectId === id && 'text' in changes && 'text' in o
            ? { ...changes, text: o.text }
            : changes;
        return {
          ...o,
          ...safeChanges,
          version: Math.max(o.version, newVersion),
          updatedAt: new Date().toISOString(),
        } as BoardObject;
      }),
    }));
  },

  applyRemoteDelete: (id) => {
    set((state) => ({
      objects: state.objects.filter((o) => o.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
      editingObjectId: state.editingObjectId === id ? null : state.editingObjectId,
    }));
  },

  applyRemoteClear: () => {
    set({ objects: [], selectedId: null, editingObjectId: null, editingIsNew: false });
  },

  applyRemoteTheme: (roomTheme) => {
    const cfg = ROOM_THEME_CONFIGS[roomTheme];
    set({
      roomTheme,
      strokeColor: cfg.defaultStroke,
      textColor: cfg.defaultTextColor,
    });
  },

  undo: () => {
    const { past, objects, future, onEmitOperation } = get();
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const nextPast = past.slice(0, -1);

    // Sync diff operations if connected
    if (onEmitOperation) {
      const prevMap = new Map(previous.map((o) => [o.id, o]));
      const currMap = new Map(objects.map((o) => [o.id, o]));
      for (const curr of objects) {
        if (!prevMap.has(curr.id)) {
          onEmitOperation('OBJECT_DELETE', { id: curr.id });
        }
      }
      for (const prevObj of previous) {
        const curr = currMap.get(prevObj.id);
        if (!curr) {
          onEmitOperation('OBJECT_ADD', { object: prevObj });
        } else if (JSON.stringify(curr) !== JSON.stringify(prevObj)) {
          onEmitOperation('OBJECT_UPDATE', {
            id: prevObj.id,
            baseVersion: curr.version,
            changes: prevObj,
          });
        }
      }
    }

    set({
      objects: previous,
      past: nextPast,
      future: [objects, ...future.slice(0, 29)],
      selectedId: null,
    });
  },

  redo: () => {
    const { past, objects, future, onEmitOperation } = get();
    if (future.length === 0) return;
    const next = future[0];
    const nextFuture = future.slice(1);

    if (onEmitOperation) {
      const nextMap = new Map(next.map((o) => [o.id, o]));
      const currMap = new Map(objects.map((o) => [o.id, o]));
      for (const curr of objects) {
        if (!nextMap.has(curr.id)) {
          onEmitOperation('OBJECT_DELETE', { id: curr.id });
        }
      }
      for (const nextObj of next) {
        const curr = currMap.get(nextObj.id);
        if (!curr) {
          onEmitOperation('OBJECT_ADD', { object: nextObj });
        } else if (JSON.stringify(curr) !== JSON.stringify(nextObj)) {
          onEmitOperation('OBJECT_UPDATE', {
            id: nextObj.id,
            baseVersion: curr.version,
            changes: nextObj,
          });
        }
      }
    }

    set({
      objects: next,
      past: [...past.slice(-29), objects],
      future: nextFuture,
      selectedId: null,
    });
  },
}));
