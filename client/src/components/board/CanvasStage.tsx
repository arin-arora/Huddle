import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Stage,
  Layer,
  Rect,
  Ellipse,
  Line,
  Arrow,
  Text,
  Group,
  Image as KonvaImage,
  Transformer,
} from 'react-konva';
import Konva from 'konva';
import {
  ROOM_THEME_CONFIGS,
  STICKY_FONTS,
  type ArrowObject,
  type BoardObject,
  type CircleObject,
  type FreehandObject,
  type ImageObject,
  type LineObject,
  type RectObject,
  type StickerObject,
  type StickyNoteObject,
  type TextObject,
} from '@huddle/shared';
import { createId, useBoardStore } from '../../store/boardStore';
import { doesSegmentHitObject, type Point2D } from '../../lib/canvasGeometry';
import { loadStickerImage } from '../../lib/stickerCatalog';

// Allow slight pointer jitter during double-click before Konva begins dragging
Konva.dragDistance = 5;

interface CanvasStageProps {
  onOpenStickyEditor: (obj: StickyNoteObject) => void;
  onCreateStickyAt: (x: number, y: number) => void;
  onOpenTextEditor: (obj: TextObject) => void;
  onCreateTextAt: (x: number, y: number) => void;
  onDropStickerAt: (stickerId: string, x: number, y: number) => void;
  onCursorMove?: (x: number, y: number) => void;
  stageRefExternal?: React.MutableRefObject<Konva.Stage | null>;
}

const LoadedImageNode: React.FC<{
  obj: ImageObject;
  draggable: boolean;
  listening: boolean;
  onSelect: () => void;
  onPointerDownSelect: (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => void;
  onDragStart: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (x: number, y: number) => void;
  onTransformEnd: (node: Konva.Node) => void;
  onMediaReady: () => void;
}> = ({
  obj,
  draggable,
  listening,
  onSelect,
  onPointerDownSelect,
  onDragStart,
  onDragEnd,
  onTransformEnd,
  onMediaReady,
}) => {
  const [img, setImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const image = new window.Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      setImg(image);
      onMediaReady();
    };
    image.src = obj.src;
  }, [obj.src, onMediaReady]);

  return (
    <KonvaImage
      id={obj.id}
      image={img ?? undefined}
      x={obj.x}
      y={obj.y}
      width={obj.width}
      height={obj.height}
      rotation={obj.rotation}
      draggable={draggable}
      listening={listening}
      onMouseDown={onPointerDownSelect}
      onTouchStart={onPointerDownSelect}
      onClick={onSelect}
      onTap={onSelect}
      onDragStart={onDragStart}
      onDragEnd={(e) => onDragEnd(e.target.x(), e.target.y())}
      onTransformEnd={(e) => onTransformEnd(e.target)}
    />
  );
};

const LoadedStickerNode: React.FC<{
  obj: StickerObject;
  draggable: boolean;
  listening: boolean;
  onSelect: () => void;
  onPointerDownSelect: (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => void;
  onDragStart: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (x: number, y: number) => void;
  onTransformEnd: (node: Konva.Node) => void;
  onMediaReady: () => void;
}> = ({
  obj,
  draggable,
  listening,
  onSelect,
  onPointerDownSelect,
  onDragStart,
  onDragEnd,
  onTransformEnd,
  onMediaReady,
}) => {
  const [img, setImg] = useState<HTMLImageElement | null>(() =>
    loadStickerImage(obj.stickerId, (loaded) => {
      setImg(loaded);
      onMediaReady();
    }),
  );

  useEffect(() => {
    const cached = loadStickerImage(obj.stickerId, (loaded) => {
      setImg(loaded);
      onMediaReady();
    });
    if (cached) setImg(cached);
  }, [obj.stickerId, onMediaReady]);

  return (
    <KonvaImage
      id={obj.id}
      image={img ?? undefined}
      x={obj.x}
      y={obj.y}
      width={obj.width}
      height={obj.height}
      rotation={obj.rotation}
      draggable={draggable}
      listening={listening}
      onMouseDown={onPointerDownSelect}
      onTouchStart={onPointerDownSelect}
      onClick={onSelect}
      onTap={onSelect}
      onDragStart={onDragStart}
      onDragEnd={(e) => onDragEnd(e.target.x(), e.target.y())}
      onTransformEnd={(e) => onTransformEnd(e.target)}
    />
  );
};

function getCssFontName(fontId: string): string {
  const found = STICKY_FONTS.find((f) => f.id === fontId);
  return found ? found.id : fontId || 'Nunito Sans';
}

function getCssFontFamily(fontId: string): string {
  const found = STICKY_FONTS.find((f) => f.id === fontId);
  return found ? found.cssFamily : '"Nunito Sans", sans-serif';
}

const ERASER_CURSOR =
  'url("data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">' +
      '<path d="M14.5 3.5L20.5 9.5L10.5 19.5H5.5L3.5 17.5L14.5 3.5Z" fill="#FFFFFF" stroke="#24553C" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M8.5 11.5L14.5 17.5" stroke="#347A58" stroke-width="2"/>' +
    '</svg>',
  ) +
  '") 5 19, cell';

export const CanvasStage: React.FC<CanvasStageProps> = ({
  onOpenStickyEditor,
  onCreateStickyAt,
  onOpenTextEditor,
  onCreateTextAt,
  onDropStickerAt,
  onCursorMove,
  stageRefExternal,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const inlineTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight - 64 });
  const [draftObject, setDraftObject] = useState<BoardObject | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [spacePressed, setSpacePressed] = useState(false);
  const [isTransforming, setIsTransforming] = useState(false);
  const [mediaTick, setMediaTick] = useState(0);
  const notifyMediaReady = React.useCallback(() => {
    setMediaTick((n) => n + 1);
  }, []);

  const isErasingRef = useRef(false);
  const erasedInGestureRef = useRef<Set<string>>(new Set());
  const lastEraseCanvasPtRef = useRef<Point2D | null>(null);
  const isTransformingRef = useRef(false);
  const wasEditingOnPointerDownRef = useRef(false);
  const lastPanPointerRef = useRef<{ x: number; y: number } | null>(null);
  const pinchStateRef = useRef<{
    dist: number;
    center: { x: number; y: number };
  } | null>(null);
  const drawStartRef = useRef<{ x: number; y: number } | null>(null);
  const handlePointerUpRef = useRef<() => void>(() => {});

  const {
    objects,
    selectedId,
    editingObjectId,
    editingDraft,
    activeTool,
    roomTheme,
    strokeColor,
    strokeWidth,
    fillColor,
    stageScale,
    stagePos,
    currentParticipantId,
    cursors,
    activeReactions,
    pendingSticker,
    setSelectedId,
    setEditingObjectId,
    setEditingDraft,
    commitEditing,
    cancelEditing,
    setActiveTool,
    setStageTransform,
    addObject,
    updateObject,
    deleteObject,
  } = useBoardStore();

  const themeCfg = ROOM_THEME_CONFIGS[roomTheme] ?? ROOM_THEME_CONFIGS.scrapbook;

  // Resize observer
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      setSize({ width: el.clientWidth, height: el.clientHeight });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Spacebar panning & Delete/Undo keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isInput) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setSpacePressed(true);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        deleteObject(selectedId);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          useBoardStore.getState().redo();
        } else {
          useBoardStore.getState().undo();
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd' && selectedId) {
        e.preventDefault();
        useBoardStore.getState().duplicateObject(selectedId);
      } else if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        const keyMap: Record<string, Parameters<typeof setActiveTool>[0]> = {
          v: 'select',
          h: 'hand',
          p: 'freehand',
          e: 'eraser',
          s: 'sticky',
          t: 'text',
          r: 'rect',
          c: 'circle',
          a: 'arrow',
          l: 'line',
        };
        const mapped = keyMap[e.key.toLowerCase()];
        if (mapped) {
          setActiveTool(mapped);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePressed(false);
        setIsPanning(false);
      }
    };

    const onWindowBlur = () => {
      setSpacePressed(false);
      setIsPanning(false);
      isErasingRef.current = false;
      lastEraseCanvasPtRef.current = null;
      erasedInGestureRef.current.clear();
      isTransformingRef.current = false;
      setIsTransforming(false);
    };

    const onWindowMouseUp = () => {
      handlePointerUpRef.current();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('mouseup', onWindowMouseUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('mouseup', onWindowMouseUp);
    };
  }, [selectedId, deleteObject, setActiveTool]);

  // Attach Transformer to selected node synchronously before paint (hide while inline text editing)
  useLayoutEffect(() => {
    isTransformingRef.current = false;
    setIsTransforming(false);

    const tr = transformerRef.current;
    const stage = stageRef.current;
    if (!tr || !stage) return;

    if (!selectedId || activeTool !== 'select' || editingObjectId === selectedId) {
      tr.nodes([]);
      tr.getLayer()?.batchDraw();
      return;
    }

    const attachNode = () => {
      const liveTr = transformerRef.current;
      const liveStage = stageRef.current;
      if (!liveTr || !liveStage) return false;
      const node = liveStage.findOne(`#${selectedId}`);
      if (!node) return false;
      liveTr.nodes([node]);
      liveTr.forceUpdate();
      liveTr.moveToTop();
      liveTr.getLayer()?.batchDraw();
      return true;
    };

    if (!attachNode()) {
      tr.nodes([]);
      tr.getLayer()?.batchDraw();
      const raf = requestAnimationFrame(() => {
        attachNode();
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [selectedId, activeTool, objects, editingObjectId, size.width, size.height, mediaTick]);

  // Synchronously focus inline text editor whenever editingObjectId changes
  useLayoutEffect(() => {
    if (!editingObjectId) return;
    const state = useBoardStore.getState();
    const target = state.objects.find((o) => o.id === editingObjectId);
    if (!target || (target.type !== 'sticky' && target.type !== 'text')) {
      setEditingObjectId(null);
      return;
    }

    const el = inlineTextareaRef.current;
    if (el) {
      el.focus();
      const len = state.editingDraft.length;
      el.setSelectionRange(len, len);
      if (target.type === 'text') {
        el.style.height = 'auto';
        el.style.height = `${Math.max(el.scrollHeight, target.fontSize * 1.4 * state.stageScale)}px`;
      }
      requestAnimationFrame(() => {
        if (useBoardStore.getState().editingObjectId === target.id && document.activeElement !== el) {
          el.focus();
          el.setSelectionRange(len, len);
        }
      });
    }
  }, [editingObjectId, setEditingObjectId]);

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const stage = stageRef.current;
    if (!stage) return { x: 0, y: 0 };
    const { stagePos: livePos, stageScale: liveScale } = useBoardStore.getState();
    const rect = stage.container().getBoundingClientRect();
    return {
      x: (clientX - rect.left - livePos.x) / liveScale,
      y: (clientY - rect.top - livePos.y) / liveScale,
    };
  };

  const getPointerCanvasCoords = () => {
    const stage = stageRef.current;
    if (!stage) return { x: 0, y: 0 };
    const pointer = stage.getPointerPosition();
    if (!pointer) return { x: 0, y: 0 };
    const { stagePos: livePos, stageScale: liveScale } = useBoardStore.getState();
    return {
      x: (pointer.x - livePos.x) / liveScale,
      y: (pointer.y - livePos.y) / liveScale,
    };
  };

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;

    // Trackpad pinch or Ctrl+Wheel zooms; plain wheel pans or zooms gently
    if (e.evt.ctrlKey || e.evt.metaKey || Math.abs(e.evt.deltaX) === 0) {
      const scaleBy = 1.07;
      const oldScale = stageScale;
      const pointer = stage.getPointerPosition();
      if (!pointer) return;

      const mousePointTo = {
        x: (pointer.x - stagePos.x) / oldScale,
        y: (pointer.y - stagePos.y) / oldScale,
      };

      const direction = e.evt.deltaY > 0 ? -1 : 1;
      const newScale = Math.min(3.5, Math.max(0.25, direction > 0 ? oldScale * scaleBy : oldScale / scaleBy));
      const newPos = {
        x: pointer.x - mousePointTo.x * newScale,
        y: pointer.y - mousePointTo.y * newScale,
      };
      setStageTransform(newScale, newPos);
    } else {
      setStageTransform(stageScale, {
        x: stagePos.x - e.evt.deltaX,
        y: stagePos.y - e.evt.deltaY,
      });
    }
  };

  const findBoardObjectId = (stage: Konva.Stage, startNode: Konva.Node | null): string | null => {
    const liveObjects = useBoardStore.getState().objects;
    let current: Konva.Node | null = startNode;
    while (current && current !== stage) {
      const id = current.id();
      if (id && liveObjects.some((o) => o.id === id)) return id;
      current = current.getParent();
    }
    return null;
  };

  const eraseSegment = (p0: Point2D, p1: Point2D) => {
    const { objects: liveObjects, stageScale: liveScale, deleteObject: removeObj } =
      useBoardStore.getState();
    const radiusCanvas = Math.max(8, 12 / Math.max(0.25, liveScale));
    for (const obj of liveObjects) {
      if (erasedInGestureRef.current.has(obj.id)) continue;
      if (doesSegmentHitObject(p0, p1, obj, radiusCanvas)) {
        erasedInGestureRef.current.add(obj.id);
        removeObj(obj.id);
      }
    }
  };

  const handlePointerDown = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    // Ignore multi-touch in single-pointer handler (handled by onTouchStart/Move)
    if ('touches' in e.evt && e.evt.touches.length > 1) {
      setDraftObject(null);
      return;
    }

    const stage = stageRef.current;
    if (!stage) return;

    const isMiddleClick = 'button' in e.evt && e.evt.button === 1;
    if (activeTool === 'hand' || spacePressed || isMiddleClick) {
      if (useBoardStore.getState().editingObjectId) {
        commitEditing();
      }
      setIsPanning(true);
      const pos = stage.getPointerPosition();
      if (pos) lastPanPointerRef.current = pos;
      return;
    }

    const clickedOnEmpty = e.target === stage;
    const pt = getPointerCanvasCoords();

    if (useBoardStore.getState().editingObjectId) {
      wasEditingOnPointerDownRef.current = true;
      commitEditing();
    }

    if (activeTool === 'eraser') {
      isErasingRef.current = true;
      erasedInGestureRef.current.clear();
      lastEraseCanvasPtRef.current = pt;
      if (!clickedOnEmpty) {
        const directId = findBoardObjectId(stage, e.target);
        if (directId && !erasedInGestureRef.current.has(directId)) {
          erasedInGestureRef.current.add(directId);
          deleteObject(directId);
        }
      }
      eraseSegment(pt, pt);
      return;
    }

    if (pendingSticker) {
      onDropStickerAt(pendingSticker.id, pt.x, pt.y);
      return;
    }

    if (activeTool === 'select') {
      if (clickedOnEmpty) {
        if (wasEditingOnPointerDownRef.current) {
          wasEditingOnPointerDownRef.current = false;
        } else {
          setSelectedId(null);
        }
      } else {
        wasEditingOnPointerDownRef.current = false;
      }
      return;
    }
    wasEditingOnPointerDownRef.current = false;

    const maxZ = objects.reduce((acc, o) => Math.max(acc, o.zIndex), 0);
    const now = new Date().toISOString();

    if (activeTool === 'sticky') {
      e.evt.preventDefault();
      onCreateStickyAt(pt.x, pt.y);
      return;
    }

    if (activeTool === 'text') {
      e.evt.preventDefault();
      onCreateTextAt(pt.x, pt.y);
      return;
    }

    drawStartRef.current = pt;

    if (activeTool === 'freehand') {
      setDraftObject({
        id: createId('draw'),
        type: 'freehand',
        x: 0,
        y: 0,
        rotation: 0,
        zIndex: maxZ + 1,
        version: 1,
        createdBy: currentParticipantId,
        updatedAt: now,
        points: [pt.x, pt.y],
        stroke: strokeColor,
        strokeWidth,
        opacity: 1,
      });
    } else if (activeTool === 'rect') {
      setDraftObject({
        id: createId('rect'),
        type: 'rect',
        x: pt.x,
        y: pt.y,
        width: 4,
        height: 4,
        rotation: 0,
        zIndex: maxZ + 1,
        version: 1,
        createdBy: currentParticipantId,
        updatedAt: now,
        fill: fillColor,
        stroke: strokeColor,
        strokeWidth: Math.max(2, strokeWidth),
        cornerRadius: 12,
      });
    } else if (activeTool === 'circle') {
      setDraftObject({
        id: createId('circle'),
        type: 'circle',
        x: pt.x,
        y: pt.y,
        radiusX: 4,
        radiusY: 4,
        rotation: 0,
        zIndex: maxZ + 1,
        version: 1,
        createdBy: currentParticipantId,
        updatedAt: now,
        fill: fillColor,
        stroke: strokeColor,
        strokeWidth: Math.max(2, strokeWidth),
      });
    } else if (activeTool === 'arrow') {
      setDraftObject({
        id: createId('arrow'),
        type: 'arrow',
        x: 0,
        y: 0,
        rotation: 0,
        zIndex: maxZ + 1,
        version: 1,
        createdBy: currentParticipantId,
        updatedAt: now,
        points: [pt.x, pt.y, pt.x, pt.y],
        stroke: strokeColor,
        strokeWidth: Math.max(2, strokeWidth),
      });
    } else if (activeTool === 'line') {
      setDraftObject({
        id: createId('line'),
        type: 'line',
        x: 0,
        y: 0,
        rotation: 0,
        zIndex: maxZ + 1,
        version: 1,
        createdBy: currentParticipantId,
        updatedAt: now,
        points: [pt.x, pt.y, pt.x, pt.y],
        stroke: strokeColor,
        strokeWidth: Math.max(2, strokeWidth),
      });
    }
  };

  const handlePointerMove = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if ('touches' in e.evt && e.evt.touches.length > 1) return;

    const stage = stageRef.current;
    if (!stage) return;

    const pt = getPointerCanvasCoords();
    onCursorMove?.(pt.x, pt.y);

    if (isPanning) {
      const pos = stage.getPointerPosition();
      const prev = lastPanPointerRef.current;
      if (pos && prev) {
        const { stageScale: liveScale, stagePos: livePos } = useBoardStore.getState();
        setStageTransform(liveScale, {
          x: livePos.x + (pos.x - prev.x),
          y: livePos.y + (pos.y - prev.y),
        });
        lastPanPointerRef.current = pos;
      }
      return;
    }

    if (isErasingRef.current && activeTool === 'eraser') {
      const prev = lastEraseCanvasPtRef.current ?? pt;
      eraseSegment(prev, pt);
      lastEraseCanvasPtRef.current = pt;
      return;
    }

    if (!draftObject || !drawStartRef.current) return;
    const start = drawStartRef.current;

    if (draftObject.type === 'freehand') {
      setDraftObject({
        ...draftObject,
        points: [...draftObject.points, pt.x, pt.y],
      });
    } else if (draftObject.type === 'rect') {
      setDraftObject({
        ...draftObject,
        x: Math.min(start.x, pt.x),
        y: Math.min(start.y, pt.y),
        width: Math.max(8, Math.abs(pt.x - start.x)),
        height: Math.max(8, Math.abs(pt.y - start.y)),
      });
    } else if (draftObject.type === 'circle') {
      setDraftObject({
        ...draftObject,
        x: (start.x + pt.x) / 2,
        y: (start.y + pt.y) / 2,
        radiusX: Math.max(6, Math.abs(pt.x - start.x) / 2),
        radiusY: Math.max(6, Math.abs(pt.y - start.y) / 2),
      });
    } else if (draftObject.type === 'arrow' || draftObject.type === 'line') {
      setDraftObject({
        ...draftObject,
        points: [start.x, start.y, pt.x, pt.y],
      });
    }
  };

  const handlePointerUp = () => {
    setIsPanning(false);
    isErasingRef.current = false;
    lastEraseCanvasPtRef.current = null;
    erasedInGestureRef.current.clear();
    isTransformingRef.current = false;
    setIsTransforming(false);
    lastPanPointerRef.current = null;
    drawStartRef.current = null;

    if (!draftObject) return;

    let shouldCommit = true;
    let commitObject: BoardObject = draftObject;

    if (draftObject.type === 'freehand' && draftObject.points.length < 4) {
      // Single click dot: duplicate point slightly so it renders visibly
      commitObject = {
        ...draftObject,
        points: [...draftObject.points, draftObject.points[0] + 1, draftObject.points[1] + 1],
      };
    } else if (draftObject.type === 'rect' && draftObject.width < 12 && draftObject.height < 12) {
      shouldCommit = false;
    } else if (draftObject.type === 'circle' && draftObject.radiusX < 8 && draftObject.radiusY < 8) {
      shouldCommit = false;
    } else if (
      (draftObject.type === 'arrow' || draftObject.type === 'line') &&
      Math.hypot(
        draftObject.points[2] - draftObject.points[0],
        draftObject.points[3] - draftObject.points[1],
      ) < 8
    ) {
      shouldCommit = false;
    }

    if (
      shouldCommit &&
      (commitObject.type === 'freehand' ||
        commitObject.type === 'arrow' ||
        commitObject.type === 'line')
    ) {
      const xs = commitObject.points.filter((_, i) => i % 2 === 0);
      const ys = commitObject.points.filter((_, i) => i % 2 === 1);
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);
      commitObject = {
        ...commitObject,
        x: minX,
        y: minY,
        points: commitObject.points.map((v, i) => (i % 2 === 0 ? v - minX : v - minY)),
      };
    }

    if (shouldCommit) {
      addObject(commitObject);
      if (commitObject.type !== 'freehand') {
        setSelectedId(commitObject.id);
        setActiveTool('select');
      }
    }
    setDraftObject(null);
  };
  handlePointerUpRef.current = handlePointerUp;

  // Multi-touch Pinch-to-Zoom & Two-Finger Pan
  const handleTouchStart = (e: Konva.KonvaEventObject<TouchEvent>) => {
    const touches = e.evt.touches;
    if (touches.length === 2) {
      e.evt.preventDefault();
      setDraftObject(null);
      const p1 = { x: touches[0].clientX, y: touches[0].clientY };
      const p2 = { x: touches[1].clientX, y: touches[1].clientY };
      pinchStateRef.current = {
        dist: Math.hypot(p2.x - p1.x, p2.y - p1.y),
        center: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 },
      };
    } else {
      handlePointerDown(e);
    }
  };

  const handleTouchMove = (e: Konva.KonvaEventObject<TouchEvent>) => {
    const touches = e.evt.touches;
    if (touches.length === 2 && pinchStateRef.current) {
      e.evt.preventDefault();
      const p1 = { x: touches[0].clientX, y: touches[0].clientY };
      const p2 = { x: touches[1].clientX, y: touches[1].clientY };
      const newDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const newCenter = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };

      const prev = pinchStateRef.current;
      const stage = stageRef.current;
      if (stage && prev.dist > 0) {
        const rect = stage.container().getBoundingClientRect();
        const scaleFactor = newDist / prev.dist;
        const newScale = Math.min(3.5, Math.max(0.25, stageScale * scaleFactor));
        const pointer = { x: newCenter.x - rect.left, y: newCenter.y - rect.top };
        const pointTo = toCanvasCoords(prev.center.x, prev.center.y);

        const newPos = {
          x: pointer.x - pointTo.x * newScale,
          y: pointer.y - pointTo.y * newScale,
        };
        setStageTransform(newScale, newPos);
      }

      pinchStateRef.current = { dist: newDist, center: newCenter };
    } else {
      handlePointerMove(e);
    }
  };

  const handleTouchEnd = (e: Konva.KonvaEventObject<TouchEvent>) => {
    if (e.evt.touches.length < 2) {
      pinchStateRef.current = null;
    }
    if (e.evt.touches.length === 0) {
      handlePointerUp();
    }
  };

  const handleNodeTransformEnd = (obj: BoardObject, node: Konva.Node) => {
    isTransformingRef.current = false;
    setIsTransforming(false);
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);

    if (obj.type === 'sticky') {
      updateObject(obj.id, {
        x: node.x(),
        y: node.y(),
        rotation: node.rotation(),
        width: Math.max(110, Math.round(obj.width * scaleX)),
        height: Math.max(95, Math.round(obj.height * scaleY)),
      });
    } else if (obj.type === 'rect' || obj.type === 'image' || obj.type === 'sticker') {
      updateObject(obj.id, {
        x: node.x(),
        y: node.y(),
        rotation: node.rotation(),
        width: Math.max(20, Math.round(obj.width * scaleX)),
        height: Math.max(20, Math.round(obj.height * scaleY)),
      });
    } else if (obj.type === 'circle') {
      updateObject(obj.id, {
        x: node.x(),
        y: node.y(),
        rotation: node.rotation(),
        radiusX: Math.max(12, Math.round(obj.radiusX * scaleX)),
        radiusY: Math.max(12, Math.round(obj.radiusY * scaleY)),
      });
    } else if (obj.type === 'text') {
      const scaledVertically = Math.abs(scaleY - 1) > 0.02;
      updateObject(obj.id, {
        x: node.x(),
        y: node.y(),
        rotation: node.rotation(),
        width: Math.max(60, Math.round(obj.width * scaleX)),
        fontSize: scaledVertically
          ? Math.max(12, Math.min(120, Math.round(obj.fontSize * scaleY)))
          : obj.fontSize,
      });
    } else if (obj.type === 'freehand' || obj.type === 'arrow' || obj.type === 'line') {
      const scaledPoints = obj.points.map((v, i) => (i % 2 === 0 ? v * scaleX : v * scaleY));
      updateObject(obj.id, {
        x: node.x(),
        y: node.y(),
        rotation: node.rotation(),
        points: scaledPoints,
      });
    }
  };

  const interactionState = {
    canManipulate: activeTool === 'select' && !spacePressed,
    canDragObject: activeTool === 'select' && !spacePressed && !isTransforming,
    canOpenInlineEditor: activeTool === 'select' && !spacePressed,
    nodesListen: activeTool !== 'hand' && !spacePressed,
  };

  const renderObject = (obj: BoardObject) => {
    const listening = interactionState.nodesListen;
    const draggable = interactionState.canDragObject;
    const onSelect = () => {
      if (interactionState.canManipulate) setSelectedId(obj.id);
    };
    const onPointerDownSelect = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
      if (interactionState.canManipulate && !('button' in e.evt && e.evt.button === 1)) {
        e.cancelBubble = true;
        wasEditingOnPointerDownRef.current = false;
        if (useBoardStore.getState().editingObjectId) {
          commitEditing();
        }
        setSelectedId(obj.id);
      }
    };
    const onDragStartSelect = (e: Konva.KonvaEventObject<DragEvent>) => {
      if (isTransformingRef.current || !interactionState.canManipulate) {
        e.target.stopDrag();
        return;
      }
      wasEditingOnPointerDownRef.current = false;
      setSelectedId(obj.id);
    };

    switch (obj.type) {
      case 'freehand': {
        const line = obj as FreehandObject;
        return (
          <Line
            key={line.id}
            id={line.id}
            x={line.x}
            y={line.y}
            points={line.points}
            stroke={line.stroke}
            strokeWidth={line.strokeWidth}
            opacity={line.opacity}
            rotation={line.rotation}
            tension={0.4}
            lineCap="round"
            lineJoin="round"
            hitStrokeWidth={Math.max(14, line.strokeWidth + 10)}
            listening={listening}
            draggable={draggable}
            onMouseDown={onPointerDownSelect}
            onTouchStart={onPointerDownSelect}
            onClick={onSelect}
            onTap={onSelect}
            onDragStart={onDragStartSelect}
            onDragEnd={(e) => updateObject(line.id, { x: e.target.x(), y: e.target.y() })}
            onTransformEnd={(e) => handleNodeTransformEnd(line, e.target)}
          />
        );
      }

      case 'sticky': {
        const note = obj as StickyNoteObject;
        return (
          <Group
            key={note.id}
            id={note.id}
            x={note.x}
            y={note.y}
            width={note.width}
            height={note.height}
            rotation={note.rotation}
            listening={listening}
            draggable={draggable}
            onMouseDown={onPointerDownSelect}
            onTouchStart={onPointerDownSelect}
            onClick={onSelect}
            onTap={onSelect}
            onDragStart={onDragStartSelect}
            onDblClick={() => {
              if (interactionState.canOpenInlineEditor) onOpenStickyEditor(note);
            }}
            onDblTap={() => {
              if (interactionState.canOpenInlineEditor) onOpenStickyEditor(note);
            }}
            onDragEnd={(e) => updateObject(note.id, { x: e.target.x(), y: e.target.y() })}
            onTransformEnd={(e) => handleNodeTransformEnd(note, e.target)}
          >
            {/* Paper body with slightly irregular corners & soft tactile shadow */}
            <Rect
              width={note.width}
              height={note.height}
              fill={note.backgroundColor}
              cornerRadius={[6, 14, 8, 12]}
              shadowColor="rgba(38, 55, 44, 0.16)"
              shadowBlur={14}
              shadowOffsetX={0}
              shadowOffsetY={5}
              stroke="rgba(38, 55, 44, 0.08)"
              strokeWidth={1}
            />
            {/* Playful top tape accent kept within [0..width, 0..height] for accurate Transformer bounds */}
            <Rect
              x={note.width / 2 - 22}
              y={4}
              width={44}
              height={10}
              rx={3}
              listening={false}
              fill="rgba(255, 255, 255, 0.55)"
              stroke="rgba(38, 55, 44, 0.07)"
              strokeWidth={0.8}
            />
            <Text
              x={14}
              y={20}
              width={note.width - 28}
              height={note.height - 34}
              listening={false}
              text={note.text === 'Double-tap to write...' ? '' : note.text}
              visible={editingObjectId !== note.id}
              fill={note.textColor}
              fontSize={note.fontSize}
              fontFamily={getCssFontName(note.fontFamily)}
              lineHeight={1.25}
              wrap="word"
              ellipsis
            />
          </Group>
        );
      }

      case 'text': {
        const txt = obj as TextObject;
        return (
          <Text
            key={txt.id}
            id={txt.id}
            x={txt.x}
            y={txt.y}
            width={txt.width}
            text={txt.text}
            visible={editingObjectId !== txt.id}
            fill={txt.fill}
            fontSize={txt.fontSize}
            fontFamily={getCssFontName(txt.fontFamily)}
            lineHeight={1.2}
            padding={4}
            rotation={txt.rotation}
            listening={listening}
            draggable={draggable}
            onMouseDown={onPointerDownSelect}
            onTouchStart={onPointerDownSelect}
            onClick={onSelect}
            onTap={onSelect}
            onDragStart={onDragStartSelect}
            onDblClick={() => {
              if (interactionState.canOpenInlineEditor) onOpenTextEditor(txt);
            }}
            onDblTap={() => {
              if (interactionState.canOpenInlineEditor) onOpenTextEditor(txt);
            }}
            onDragEnd={(e) => updateObject(txt.id, { x: e.target.x(), y: e.target.y() })}
            onTransformEnd={(e) => handleNodeTransformEnd(txt, e.target)}
          />
        );
      }

      case 'rect': {
        const r = obj as RectObject;
        return (
          <Rect
            key={r.id}
            id={r.id}
            x={r.x}
            y={r.y}
            width={r.width}
            height={r.height}
            fill={r.fill === 'transparent' ? 'rgba(0,0,0,0.001)' : r.fill}
            stroke={r.stroke}
            strokeWidth={r.strokeWidth}
            hitStrokeWidth={Math.max(16, r.strokeWidth + 12)}
            cornerRadius={r.cornerRadius}
            rotation={r.rotation}
            listening={listening}
            draggable={draggable}
            onMouseDown={onPointerDownSelect}
            onTouchStart={onPointerDownSelect}
            onClick={onSelect}
            onTap={onSelect}
            onDragStart={onDragStartSelect}
            onDragEnd={(e) => updateObject(r.id, { x: e.target.x(), y: e.target.y() })}
            onTransformEnd={(e) => handleNodeTransformEnd(r, e.target)}
          />
        );
      }

      case 'circle': {
        const c = obj as CircleObject;
        return (
          <Ellipse
            key={c.id}
            id={c.id}
            x={c.x}
            y={c.y}
            radiusX={c.radiusX}
            radiusY={c.radiusY}
            fill={c.fill === 'transparent' ? 'rgba(0,0,0,0.001)' : c.fill}
            stroke={c.stroke}
            strokeWidth={c.strokeWidth}
            hitStrokeWidth={Math.max(16, c.strokeWidth + 12)}
            rotation={c.rotation}
            listening={listening}
            draggable={draggable}
            onMouseDown={onPointerDownSelect}
            onTouchStart={onPointerDownSelect}
            onClick={onSelect}
            onTap={onSelect}
            onDragStart={onDragStartSelect}
            onDragEnd={(e) => updateObject(c.id, { x: e.target.x(), y: e.target.y() })}
            onTransformEnd={(e) => handleNodeTransformEnd(c, e.target)}
          />
        );
      }

      case 'arrow': {
        const arr = obj as ArrowObject;
        return (
          <Arrow
            key={arr.id}
            id={arr.id}
            x={arr.x}
            y={arr.y}
            points={arr.points}
            stroke={arr.stroke}
            fill={arr.stroke}
            strokeWidth={arr.strokeWidth}
            pointerLength={12}
            pointerWidth={11}
            rotation={arr.rotation}
            hitStrokeWidth={24}
            listening={listening}
            draggable={draggable}
            onMouseDown={onPointerDownSelect}
            onTouchStart={onPointerDownSelect}
            onClick={onSelect}
            onTap={onSelect}
            onDragStart={onDragStartSelect}
            onDragEnd={(e) => updateObject(arr.id, { x: e.target.x(), y: e.target.y() })}
            onTransformEnd={(e) => handleNodeTransformEnd(arr, e.target)}
          />
        );
      }

      case 'line': {
        const ln = obj as LineObject;
        return (
          <Line
            key={ln.id}
            id={ln.id}
            x={ln.x}
            y={ln.y}
            points={ln.points}
            stroke={ln.stroke}
            strokeWidth={ln.strokeWidth}
            lineCap="round"
            rotation={ln.rotation}
            hitStrokeWidth={24}
            listening={listening}
            draggable={draggable}
            onMouseDown={onPointerDownSelect}
            onTouchStart={onPointerDownSelect}
            onClick={onSelect}
            onTap={onSelect}
            onDragStart={onDragStartSelect}
            onDragEnd={(e) => updateObject(ln.id, { x: e.target.x(), y: e.target.y() })}
            onTransformEnd={(e) => handleNodeTransformEnd(ln, e.target)}
          />
        );
      }

      case 'image': {
        const im = obj as ImageObject;
        return (
          <LoadedImageNode
            key={im.id}
            obj={im}
            listening={listening}
            draggable={draggable}
            onPointerDownSelect={onPointerDownSelect}
            onSelect={onSelect}
            onDragStart={onDragStartSelect}
            onDragEnd={(x, y) => updateObject(im.id, { x, y })}
            onTransformEnd={(node) => handleNodeTransformEnd(im, node)}
            onMediaReady={notifyMediaReady}
          />
        );
      }

      case 'sticker': {
        const st = obj as StickerObject;
        return (
          <LoadedStickerNode
            key={st.id}
            obj={st}
            listening={listening}
            draggable={draggable}
            onPointerDownSelect={onPointerDownSelect}
            onSelect={onSelect}
            onDragStart={onDragStartSelect}
            onDragEnd={(x, y) => updateObject(st.id, { x, y })}
            onTransformEnd={(node) => handleNodeTransformEnd(st, node)}
            onMediaReady={notifyMediaReady}
          />
        );
      }
    }
  };

  const backgroundStyle: React.CSSProperties =
    themeCfg.patternType === 'grid'
      ? {
          backgroundColor: themeCfg.canvasBg,
          backgroundImage: `linear-gradient(to right, ${themeCfg.patternColor} 1px, transparent 1px), linear-gradient(to bottom, ${themeCfg.patternColor} 1px, transparent 1px)`,
          backgroundSize: `${28 * stageScale}px ${28 * stageScale}px`,
          backgroundPosition: `${stagePos.x}px ${stagePos.y}px`,
        }
      : {
          backgroundColor: themeCfg.canvasBg,
          backgroundImage: `radial-gradient(${themeCfg.patternColor} 1.4px, transparent 1.4px)`,
          backgroundSize: `${24 * stageScale}px ${24 * stageScale}px`,
          backgroundPosition: `${stagePos.x}px ${stagePos.y}px`,
        };

  const cursorClass =
    activeTool === 'hand' || spacePressed || isPanning
      ? 'cursor-grab active:cursor-grabbing'
      : activeTool === 'select'
      ? 'cursor-default'
      : activeTool === 'eraser'
      ? ''
      : 'cursor-crosshair';

  const remoteCursors = Object.values(cursors).filter(
    (c) => c.participantId !== currentParticipantId && Date.now() - c.updatedAt < 15000,
  );

  const editingObject = editingObjectId
    ? objects.find((o) => o.id === editingObjectId) ?? null
    : null;

  return (
    <div
      ref={containerRef}
      onMouseDownCapture={(e) => {
        if (
          useBoardStore.getState().editingObjectId &&
          e.target !== inlineTextareaRef.current
        ) {
          wasEditingOnPointerDownRef.current = true;
        }
      }}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('application/x-huddle-sticker')) {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        }
      }}
      onDrop={(e) => {
        const stickerId = e.dataTransfer.getData('application/x-huddle-sticker');
        if (!stickerId) return;
        e.preventDefault();
        const pt = toCanvasCoords(e.clientX, e.clientY);
        onDropStickerAt(stickerId, pt.x, pt.y);
      }}
      className={`relative w-full h-full overflow-hidden board-viewport transition-colors duration-300 ${cursorClass}`}
      style={{
        ...backgroundStyle,
        ...(activeTool === 'eraser' && !spacePressed && !isPanning
          ? { cursor: ERASER_CURSOR }
          : {}),
      }}
    >
      <Stage
        ref={(node) => {
          stageRef.current = node;
          if (stageRefExternal) stageRefExternal.current = node;
        }}
        width={size.width}
        height={size.height}
        scaleX={stageScale}
        scaleY={stageScale}
        x={stagePos.x}
        y={stagePos.y}
        onWheel={handleWheel}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <Layer>
          {objects
            .slice()
            .sort((a, b) => a.zIndex - b.zIndex)
            .map(renderObject)}
          {draftObject && renderObject(draftObject)}
          <Transformer
            ref={transformerRef}
            rotateEnabled
            flipEnabled={false}
            keepRatio={false}
            ignoreStroke
            padding={2}
            rotateAnchorOffset={32}
            enabledAnchors={[
              'top-left',
              'top-center',
              'top-right',
              'middle-right',
              'bottom-right',
              'bottom-center',
              'bottom-left',
              'middle-left',
            ]}
            anchorSize={14}
            anchorCornerRadius={7}
            borderStroke="#347A58"
            anchorStroke="#24553C"
            anchorFill="#FFFFFF"
            onMouseDown={(e) => {
              e.cancelBubble = true;
            }}
            onTouchStart={(e) => {
              e.cancelBubble = true;
            }}
            onTransformStart={() => {
              isTransformingRef.current = true;
              setIsTransforming(true);
            }}
            boundBoxFunc={(oldBox, newBox) => {
              if (newBox.width < 12 || newBox.height < 12) return oldBox;
              return newBox;
            }}
          />
        </Layer>
      </Stage>

      {/* Direct Inline Canvas Text Editor (Sticky Notes & Text Boxes) */}
      {editingObject && (editingObject.type === 'sticky' || editingObject.type === 'text') && (
        <textarea
          ref={inlineTextareaRef}
          autoFocus
          data-testid="inline-canvas-editor"
          aria-label={editingObject.type === 'sticky' ? 'Edit sticky note text' : 'Edit text box'}
          value={editingDraft}
          placeholder={editingObject.type === 'sticky' ? 'Write a note...' : 'Type something...'}
          onChange={(e) => {
            setEditingDraft(e.target.value);
            if (editingObject.type === 'text') {
              e.target.style.height = 'auto';
              e.target.style.height = `${Math.max(
                e.target.scrollHeight,
                editingObject.fontSize * 1.4 * stageScale,
              )}px`;
            }
          }}
          onBlur={() => commitEditing()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Escape') {
              e.preventDefault();
              cancelEditing();
            } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              e.preventDefault();
              commitEditing();
            }
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          className={
            editingObject.type === 'sticky'
              ? 'absolute z-30 bg-white/25 rounded-md border-2 border-dashed border-huddle-secondary resize-none outline-none overflow-y-auto placeholder:text-[#26372C]/45'
              : 'absolute z-30 bg-white/85 dark:bg-[#1D2621]/85 rounded-md border-2 border-dashed border-huddle-forest resize-none outline-none overflow-hidden placeholder:text-huddle-muted'
          }
          style={
            editingObject.type === 'sticky'
              ? {
                  left: `${editingObject.x * stageScale + stagePos.x}px`,
                  top: `${editingObject.y * stageScale + stagePos.y}px`,
                  width: `${Math.max(40, editingObject.width - 12) * stageScale}px`,
                  height: `${Math.max(40, editingObject.height - 28) * stageScale}px`,
                  padding: `${4 * stageScale}px ${8 * stageScale}px`,
                  transformOrigin: 'top left',
                  transform: `rotate(${editingObject.rotation}deg) translate(${6 * stageScale}px, ${22 * stageScale}px)`,
                  fontSize: `${editingObject.fontSize * stageScale}px`,
                  fontFamily: getCssFontFamily(editingObject.fontFamily),
                  lineHeight: 1.25,
                  color: editingObject.textColor,
                }
              : {
                  left: `${editingObject.x * stageScale + stagePos.x}px`,
                  top: `${editingObject.y * stageScale + stagePos.y}px`,
                  width: `${Math.max(120, editingObject.width) * stageScale}px`,
                  minHeight: `${Math.max(32, editingObject.fontSize * 1.4) * stageScale}px`,
                  padding: `${4 * stageScale}px`,
                  transformOrigin: 'top left',
                  transform: `rotate(${editingObject.rotation}deg)`,
                  fontSize: `${editingObject.fontSize * stageScale}px`,
                  fontFamily: getCssFontFamily(editingObject.fontFamily),
                  lineHeight: 1.2,
                  color: editingObject.fill,
                }
          }
        />
      )}

      {/* Remote Live Cursors + Temporary Emoji Reactions near Cursors */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {remoteCursors.map((cursor) => {
          const screenX = cursor.x * stageScale + stagePos.x;
          const screenY = cursor.y * stageScale + stagePos.y;
          return (
            <div
              key={cursor.participantId}
              className="absolute top-0 left-0 transition-transform duration-75 ease-out flex items-start gap-1"
              style={{ transform: `translate(${screenX}px, ${screenY}px)` }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 3L20 11L12 13.5L9.5 21L4 3Z"
                  fill={cursor.color}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                className="mt-3 px-2 py-0.5 rounded-full text-[11px] font-bold text-white shadow-sm whitespace-nowrap"
                style={{ backgroundColor: cursor.color }}
              >
                {cursor.displayName}
              </span>
            </div>
          );
        })}

        {activeReactions.map((rx) => {
          const cursor = cursors[rx.participantId];
          const canvasX = cursor?.x ?? rx.x;
          const canvasY = cursor?.y ?? rx.y;
          if (canvasX === undefined || canvasY === undefined) return null;
          const screenX = canvasX * stageScale + stagePos.x;
          const screenY = canvasY * stageScale + stagePos.y;
          return (
            <div
              key={rx.id}
              data-testid="cursor-reaction-float"
              className="absolute top-0 left-0 animate-reaction-float flex flex-col items-center"
              style={{ left: `${screenX}px`, top: `${screenY - 12}px` }}
            >
              <span className="text-3xl drop-shadow-sm select-none">{rx.emoji}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
