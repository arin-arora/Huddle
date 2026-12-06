import type {
  ArrowObject,
  BoardObject,
  CircleObject,
  FreehandObject,
  LineObject,
  TextObject,
} from '@huddle/shared';

export interface Point2D {
  x: number;
  y: number;
}

/** Rotate point around (cx, cy) by inverse object rotation (degrees). */
function toLocalCoords(pt: Point2D, cx: number, cy: number, rotationDeg: number): Point2D {
  if (!rotationDeg) {
    return { x: pt.x - cx, y: pt.y - cy };
  }
  const rad = (-rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = pt.x - cx;
  const dy = pt.y - cy;
  return {
    x: dx * cos - dy * sin,
    y: dx * sin + dy * cos,
  };
}

/** Distance from point p to segment [a, b]. */
function distPointToSegment(p: Point2D, a: Point2D, b: Point2D): number {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const lenSq = vx * vx + vy * vy;
  if (lenSq === 0) {
    return Math.hypot(p.x - a.x, p.y - a.y);
  }
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / lenSq));
  return Math.hypot(p.x - (a.x + t * vx), p.y - (a.y + t * vy));
}

function orientation(a: Point2D, b: Point2D, c: Point2D): number {
  const val = (b.y - a.y) * (c.x - b.x) - (b.x - a.x) * (c.y - b.y);
  if (Math.abs(val) < 1e-9) return 0;
  return val > 0 ? 1 : 2;
}

function onSegment(a: Point2D, b: Point2D, c: Point2D): boolean {
  return (
    b.x <= Math.max(a.x, c.x) + 1e-9 &&
    b.x >= Math.min(a.x, c.x) - 1e-9 &&
    b.y <= Math.max(a.y, c.y) + 1e-9 &&
    b.y >= Math.min(a.y, c.y) - 1e-9
  );
}

function segmentsIntersect(p1: Point2D, q1: Point2D, p2: Point2D, q2: Point2D): boolean {
  const o1 = orientation(p1, q1, p2);
  const o2 = orientation(p1, q1, q2);
  const o3 = orientation(p2, q2, p1);
  const o4 = orientation(p2, q2, q1);
  if (o1 !== o2 && o3 !== o4) return true;
  if (o1 === 0 && onSegment(p1, p2, q1)) return true;
  if (o2 === 0 && onSegment(p1, q2, q1)) return true;
  if (o3 === 0 && onSegment(p2, p1, q2)) return true;
  if (o4 === 0 && onSegment(p2, q1, q2)) return true;
  return false;
}

/** Exact minimum distance between segments [a1, a2] and [b1, b2]. */
function distSegmentToSegment(a1: Point2D, a2: Point2D, b1: Point2D, b2: Point2D): number {
  if (segmentsIntersect(a1, a2, b1, b2)) return 0;
  return Math.min(
    distPointToSegment(a1, b1, b2),
    distPointToSegment(a2, b1, b2),
    distPointToSegment(b1, a1, a2),
    distPointToSegment(b2, a1, a2),
  );
}

/** Liang-Barsky segment-vs-AABB intersection in local space. */
function segmentIntersectsBox(
  p0: Point2D,
  p1: Point2D,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
): boolean {
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  let t0 = 0;
  let t1 = 1;

  const clip = (p: number, q: number): boolean => {
    if (Math.abs(p) < 1e-9) {
      return q >= 0;
    }
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
    return true;
  };

  return (
    clip(-dx, p0.x - minX) &&
    clip(dx, maxX - p0.x) &&
    clip(-dy, p0.y - minY) &&
    clip(dy, maxY - p0.y) &&
    t0 <= t1
  );
}

function estimateTextHeight(txt: TextObject): number {
  const innerWidth = Math.max(40, txt.width - 8);
  const avgCharWidth = Math.max(6, txt.fontSize * 0.52);
  const charsPerLine = Math.max(4, Math.floor(innerWidth / avgCharWidth));
  const rawLines = (txt.text || ' ').split('\n');
  let totalLines = 0;
  for (const line of rawLines) {
    totalLines += Math.max(1, Math.ceil(line.length / charsPerLine));
  }
  return Math.max(txt.fontSize * 1.4 + 8, totalLines * txt.fontSize * 1.2 + 10);
}

/**
 * Geometric hit-test of a canvas-space eraser segment [p0, p1] against any BoardObject.
 * Accounts for canvas coordinates, rotation, stroke width, and zoom-normalized eraser radius.
 */
export function doesSegmentHitObject(
  p0: Point2D,
  p1: Point2D,
  obj: BoardObject,
  eraserRadiusCanvas: number,
): boolean {
  const lp0 = toLocalCoords(p0, obj.x, obj.y, obj.rotation || 0);
  const lp1 = toLocalCoords(p1, obj.x, obj.y, obj.rotation || 0);

  switch (obj.type) {
    case 'sticky':
    case 'image':
    case 'sticker': {
      return segmentIntersectsBox(
        lp0,
        lp1,
        -eraserRadiusCanvas,
        -eraserRadiusCanvas,
        obj.width + eraserRadiusCanvas,
        obj.height + eraserRadiusCanvas,
      );
    }

    case 'rect': {
      const pad = eraserRadiusCanvas + obj.strokeWidth / 2;
      return segmentIntersectsBox(lp0, lp1, -pad, -pad, obj.width + pad, obj.height + pad);
    }

    case 'text': {
      const h = estimateTextHeight(obj);
      return segmentIntersectsBox(
        lp0,
        lp1,
        -eraserRadiusCanvas,
        -eraserRadiusCanvas,
        Math.max(40, obj.width) + eraserRadiusCanvas,
        h + eraserRadiusCanvas,
      );
    }

    case 'circle': {
      const c = obj as CircleObject;
      const rx = Math.max(4, c.radiusX) + eraserRadiusCanvas + c.strokeWidth / 2;
      const ry = Math.max(4, c.radiusY) + eraserRadiusCanvas + c.strokeWidth / 2;
      const dist = Math.hypot(lp1.x - lp0.x, lp1.y - lp0.y);
      const samples = Math.max(1, Math.ceil(dist / 4));
      for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        const x = lp0.x + (lp1.x - lp0.x) * t;
        const y = lp0.y + (lp1.y - lp0.y) * t;
        if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) {
          return true;
        }
      }
      return false;
    }

    case 'freehand':
    case 'arrow':
    case 'line': {
      const lineObj = obj as FreehandObject | ArrowObject | LineObject;
      const pts = lineObj.points;
      if (pts.length < 2) return false;
      const hitRadius = eraserRadiusCanvas + Math.max(4, lineObj.strokeWidth / 2 + 4);
      if (pts.length < 4) {
        return distPointToSegment({ x: pts[0], y: pts[1] }, lp0, lp1) <= hitRadius;
      }
      for (let i = 0; i < pts.length - 2; i += 2) {
        const a = { x: pts[i], y: pts[i + 1] };
        const b = { x: pts[i + 2], y: pts[i + 3] };
        if (distSegmentToSegment(lp0, lp1, a, b) <= hitRadius) {
          return true;
        }
      }
      return false;
    }
  }
}
