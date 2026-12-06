import React, { useRef, useState } from 'react';
import type Konva from 'konva';
import {
  STICKER_METADATA,
  type ImageObject,
  type StickerMetadata,
  type StickerObject,
  type StickyNoteObject,
  type TextObject,
} from '@huddle/shared';
import { createId, useBoardStore } from '../store/boardStore';
import { getStickerMetadata } from '../lib/stickerCatalog';
import { BoardTopBar } from '../components/board/BoardTopBar';
import { DesktopToolbar } from '../components/board/DesktopToolbar';
import { MobileBottomToolbar } from '../components/board/MobileBottomToolbar';
import { PropertiesPanel } from '../components/board/PropertiesPanel';
import { CanvasStage } from '../components/board/CanvasStage';
import { PersonalPreferencesModal } from '../components/board/PersonalPreferencesModal';
import { ConfirmModal } from '../components/board/ConfirmModal';
import { ParticipantsDrawer } from '../components/board/ParticipantsDrawer';
import { StickerLibrary } from '../components/board/StickerLibrary';
import { ReactionBar } from '../components/board/ReactionBar';

interface BoardWorkspaceProps {
  onManualSave?: () => void;
  onCursorMove?: (x: number, y: number) => void;
  onSendReaction?: (emoji: string, x?: number, y?: number) => void;
  onUploadImage?: (file: File) => Promise<string | null>;
  onLeaveRoom?: () => void;
}

export const BoardWorkspace: React.FC<BoardWorkspaceProps> = ({
  onManualSave,
  onCursorMove,
  onSendReaction,
  onUploadImage,
  onLeaveRoom,
}) => {
  const stageRef = useRef<Konva.Stage | null>(null);
  const lastLocalCursorRef = useRef<{ x: number; y: number } | null>(null);

  const {
    roomId,
    objects,
    selectedId,
    stickyColor,
    stickyFont,
    stickyFontSize,
    textColor,
    textFontSize,
    currentParticipantId,
    currentParticipantName,
    participants,
    pendingSticker,
    stagePos,
    stageScale,
    addObject,
    clearBoard,
    setSelectedId,
    setEditingObjectId,
    setActiveTool,
    setPendingSticker,
    addReaction,
    setLastSavedAt,
  } = useBoardStore();

  const [prefsOpen, setPrefsOpen] = useState(false);
  const [participantsOpen, setParticipantsOpen] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [mobilePropsOpen, setMobilePropsOpen] = useState(false);
  const [stickerLibraryOpen, setStickerLibraryOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const getViewportCenter = () => ({
    x: (-stagePos.x + window.innerWidth / 2) / stageScale,
    y: (-stagePos.y + Math.max(240, window.innerHeight - 64) / 2) / stageScale,
  });

  const findNonOverlappingStickyPosition = (desiredX: number, desiredY: number, width: number, height: number) => {
    const stickies = objects.filter((o): o is StickyNoteObject => o.type === 'sticky');
    const minX = (-stagePos.x + 88) / stageScale;
    const minY = (-stagePos.y + 24) / stageScale;
    const maxX = Math.max(minX + 60, (-stagePos.x + window.innerWidth - width - 88) / stageScale);
    const maxY = Math.max(minY + 60, (-stagePos.y + window.innerHeight - height - 120) / stageScale);

    const clampX = (val: number) => Math.min(maxX, Math.max(minX, val));
    const clampY = (val: number) => Math.min(maxY, Math.max(minY, val));

    const startX = clampX(desiredX);
    const startY = clampY(desiredY);

    // Pass 1: prefer full non-overlapping positions near the target spot
    const offsets: [number, number][] = [
      [0, 0],
      [width + 20, 0],
      [0, height + 20],
      [-(width + 20), 0],
      [width + 20, height + 20],
      [0, -(height + 20)],
      [-(width + 20), height + 20],
      [2 * (width + 20), 0],
    ];
    for (const [ox, oy] of offsets) {
      const candX = clampX(startX + ox);
      const candY = clampY(startY + oy);
      const overlaps = stickies.some(
        (s) => Math.abs(s.x - candX) < width - 16 && Math.abs(s.y - candY) < height - 16,
      );
      if (!overlaps) {
        return { x: Math.round(candX), y: Math.round(candY) };
      }
    }

    // Pass 2: fallback cascade if viewport is crowded (e.g., many notes on small screens)
    for (let step = 0; step < 24; step++) {
      const col = step % 4;
      const row = Math.floor(step / 4);
      const candX = clampX(startX + col * 44);
      const candY = clampY(startY + row * 44);
      const overlaps = stickies.some(
        (s) => Math.abs(s.x - candX) < 36 && Math.abs(s.y - candY) < 36,
      );
      if (!overlaps) {
        return { x: Math.round(candX), y: Math.round(candY) };
      }
    }

    return {
      x: Math.round(clampX(startX + (stickies.length % 6) * 32)),
      y: Math.round(clampY(startY + (stickies.length % 6) * 32)),
    };
  };

  const createStickyAndEditInline = (canvasX?: number, canvasY?: number) => {
    const width = 195;
    const height = 180;
    const baseCenter =
      canvasX !== undefined && canvasY !== undefined
        ? { x: canvasX, y: canvasY }
        : getViewportCenter();
    const pos = findNonOverlappingStickyPosition(
      baseCenter.x - width / 2,
      baseCenter.y - height / 2,
      width,
      height,
    );
    const maxZ = objects.reduce((acc, o) => Math.max(acc, o.zIndex), 0);
    const note: StickyNoteObject = {
      id: createId('sticky'),
      type: 'sticky',
      x: pos.x,
      y: pos.y,
      width,
      height,
      rotation: Number(((Math.random() - 0.5) * 4).toFixed(1)),
      zIndex: maxZ + 1,
      version: 1,
      createdBy: currentParticipantId,
      updatedAt: new Date().toISOString(),
      cornerSeed: Math.random(),
      text: '',
      backgroundColor: stickyColor,
      textColor: '#26372C',
      fontFamily: stickyFont,
      fontSize: stickyFontSize,
    };
    addObject(note);
    setSelectedId(note.id);
    setActiveTool('select');
    setEditingObjectId(note.id, true);
  };

  const createTextAndEditInline = (canvasX?: number, canvasY?: number) => {
    const coords =
      canvasX !== undefined && canvasY !== undefined ? { x: canvasX, y: canvasY } : getViewportCenter();
    const maxZ = objects.reduce((acc, o) => Math.max(acc, o.zIndex), 0);
    const textObj: TextObject = {
      id: createId('text'),
      type: 'text',
      x: Math.round(coords.x),
      y: Math.round(coords.y),
      width: 240,
      rotation: 0,
      zIndex: maxZ + 1,
      version: 1,
      createdBy: currentParticipantId,
      updatedAt: new Date().toISOString(),
      text: '',
      fill: textColor,
      fontFamily: 'Nunito Sans',
      fontSize: textFontSize,
    };
    addObject(textObj);
    setSelectedId(textObj.id);
    setActiveTool('select');
    setEditingObjectId(textObj.id, true);
  };

  const handleImageFileSelected = async (file: File) => {
    setUploadError(null);
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
      setUploadError('Please choose a PNG, JPG, WebP, or GIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image must be 5 MB or smaller.');
      return;
    }

    let srcUrl: string | null = null;
    if (onUploadImage) {
      srcUrl = await onUploadImage(file);
    } else {
      srcUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.readAsDataURL(file);
      });
    }

    if (!srcUrl) {
      setUploadError('Could not upload image. Please try again.');
      return;
    }

    const imgEl = new window.Image();
    imgEl.onload = () => {
      const maxDim = 320;
      const ratio = Math.min(1, maxDim / Math.max(imgEl.width || 300, imgEl.height || 300));
      const width = Math.max(80, Math.round((imgEl.width || 240) * ratio));
      const height = Math.max(80, Math.round((imgEl.height || 240) * ratio));
      const center = getViewportCenter();
      const maxZ = objects.reduce((acc, o) => Math.max(acc, o.zIndex), 0);

      const imageObj: ImageObject = {
        id: createId('img'),
        type: 'image',
        x: center.x - width / 2,
        y: center.y - height / 2,
        width,
        height,
        rotation: 0,
        zIndex: maxZ + 1,
        version: 1,
        createdBy: currentParticipantId,
        updatedAt: new Date().toISOString(),
        src: srcUrl!,
        alt: file.name,
      };
      addObject(imageObj);
      setSelectedId(imageObj.id);
      setActiveTool('select');
    };
    imgEl.src = srcUrl;
  };

  const placeSticker = (sticker: StickerMetadata, canvasCenterX?: number, canvasCenterY?: number) => {
    const center =
      canvasCenterX !== undefined && canvasCenterY !== undefined
        ? { x: canvasCenterX, y: canvasCenterY }
        : getViewportCenter();

    const width = sticker.defaultWidth;
    const height = sticker.defaultHeight;
    const stickersOnBoard = objects.filter((o): o is StickerObject => o.type === 'sticker');
    const offset = canvasCenterX === undefined ? (stickersOnBoard.length % 5) * 28 : 0;

    const maxZ = objects.reduce((acc, o) => Math.max(acc, o.zIndex), 0);
    const stickerObj: StickerObject = {
      id: createId('sticker'),
      type: 'sticker',
      stickerId: sticker.id,
      label: sticker.name,
      x: Math.round(center.x - width / 2 + offset),
      y: Math.round(center.y - height / 2 + offset),
      width,
      height,
      rotation: 0,
      zIndex: maxZ + 1,
      version: 1,
      createdBy: currentParticipantId,
      updatedAt: new Date().toISOString(),
    };

    addObject(stickerObj);
    setSelectedId(stickerObj.id);
    setActiveTool('select');
    setPendingSticker(null);
  };

  const handleSendReaction = (emoji: string) => {
    const coords = lastLocalCursorRef.current ?? getViewportCenter();
    if (onSendReaction) {
      onSendReaction(emoji, coords.x, coords.y);
    } else {
      // Local playground mode fallback
      const me = participants.find((p) => p.id === currentParticipantId);
      addReaction({
        id: createId('rx'),
        roomId: roomId || 'local-playground',
        participantId: currentParticipantId,
        displayName: currentParticipantName || 'You',
        color: me?.color || '#24553C',
        emoji,
        x: coords.x,
        y: coords.y,
        createdAt: Date.now(),
      });
    }
  };

  const handleSaveBoard = () => {
    if (onManualSave) {
      onManualSave();
    } else {
      try {
        localStorage.setItem('huddle-local-board', JSON.stringify(objects));
        setLastSavedAt(new Date().toISOString());
      } catch {
        // Ignore storage quota issues
      }
    }
  };

  return (
    <div className="h-[100dvh] w-screen flex flex-col overflow-hidden bg-huddle-cream dark:bg-[#141B17]">
      <BoardTopBar
        onOpenPreferences={() => setPrefsOpen(true)}
        onOpenParticipants={() => setParticipantsOpen(true)}
        onRequestClear={() => setClearConfirmOpen(true)}
        onSaveBoard={handleSaveBoard}
      />

      {uploadError && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold shadow-soft">
          {uploadError}
        </div>
      )}

      <div className="relative flex-1 overflow-hidden">
        {/* Left Vertical Desktop Toolbar */}
        <div className="fixed left-4 top-1/2 -translate-y-1/2 z-20">
          <DesktopToolbar
            onImageFileSelected={handleImageFileSelected}
            stickerLibraryOpen={stickerLibraryOpen}
            onToggleStickerLibrary={() => setStickerLibraryOpen((v) => !v)}
          />
        </div>

        {/* Sticker Library Panel (Desktop popover / Mobile bottom sheet) */}
        <StickerLibrary
          isOpen={stickerLibraryOpen}
          onClose={() => setStickerLibraryOpen(false)}
          onPlaceSticker={(sticker, mode) => {
            if (mode === 'tap-to-place') {
              setPendingSticker(sticker);
              setStickerLibraryOpen(false);
            } else {
              placeSticker(sticker);
            }
          }}
        />

        {/* Mobile Tap-to-Place Sticker Hint Pill */}
        {pendingSticker && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-3.5 py-2 rounded-full bg-huddle-forest text-white text-xs font-bold shadow-soft">
            <span>Tap board to place {pendingSticker.name}</span>
            <button
              type="button"
              onClick={() => placeSticker(pendingSticker)}
              className="px-2 py-0.5 rounded-full bg-white/20 hover:bg-white/30"
            >
              Drop center
            </button>
            <button
              type="button"
              onClick={() => setPendingSticker(null)}
              className="px-2 py-0.5 rounded-full bg-black/20 hover:bg-black/30"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Central Interactive Konva Canvas */}
        <CanvasStage
          stageRefExternal={stageRef}
          onOpenStickyEditor={(obj) => setEditingObjectId(obj.id, false)}
          onCreateStickyAt={(x, y) => createStickyAndEditInline(x, y)}
          onOpenTextEditor={(obj) => setEditingObjectId(obj.id, false)}
          onCreateTextAt={(x, y) => createTextAndEditInline(x, y)}
          onDropStickerAt={(stickerId, x, y) => {
            const meta =
              getStickerMetadata(stickerId) ??
              STICKER_METADATA.find((s) => s.id === stickerId);
            if (meta) placeSticker(meta, x, y);
          }}
          onCursorMove={(x, y) => {
            lastLocalCursorRef.current = { x, y };
            onCursorMove?.(x, y);
          }}
        />

        {/* Quick Emoji Reaction Bar */}
        <ReactionBar onSendReaction={handleSendReaction} />

        {/* Contextual Properties Panel (Desktop Side + Mobile Bottom Sheet) */}
        <PropertiesPanel
          onEditSticky={(obj) => setEditingObjectId(obj.id, false)}
          onEditText={(obj) => setEditingObjectId(obj.id, false)}
          mobileOpen={mobilePropsOpen}
          onCloseMobile={() => setMobilePropsOpen(false)}
        />

        {/* Mobile Floating Bottom Toolbar */}
        <MobileBottomToolbar
          onQuickAddSticky={() => createStickyAndEditInline()}
          onQuickAddText={() => createTextAndEditInline()}
          onOpenStickerLibrary={() => setStickerLibraryOpen(true)}
          onImageFileSelected={handleImageFileSelected}
          onOpenPropertiesSheet={() => setMobilePropsOpen(true)}
          hasSelection={Boolean(selectedId)}
        />
      </div>

      <PersonalPreferencesModal isOpen={prefsOpen} onClose={() => setPrefsOpen(false)} />

      <ParticipantsDrawer
        isOpen={participantsOpen}
        onClose={() => setParticipantsOpen(false)}
        onLeaveRoom={onLeaveRoom}
      />

      <ConfirmModal
        isOpen={clearConfirmOpen}
        title="Clear the entire board?"
        description="This removes every drawing, sticky note, shape, and photo from the canvas for everyone in the room."
        confirmLabel="Clear board"
        danger
        onConfirm={() => {
          clearBoard(true);
          setClearConfirmOpen(false);
        }}
        onCancel={() => setClearConfirmOpen(false)}
      />
    </div>
  );
};
