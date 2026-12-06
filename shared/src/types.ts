export const ROOM_THEMES = ['scrapbook', 'minimal', 'neon', 'doodle'] as const;
export type RoomThemeId = (typeof ROOM_THEMES)[number];

export const TOOL_TYPES = [
  'select',
  'hand',
  'freehand',
  'eraser',
  'sticky',
  'text',
  'rect',
  'circle',
  'arrow',
  'line',
  'image',
] as const;
export type ToolType = (typeof TOOL_TYPES)[number];

export const BOARD_OBJECT_TYPES = [
  'freehand',
  'sticky',
  'text',
  'rect',
  'circle',
  'arrow',
  'line',
  'image',
  'sticker',
] as const;
export type BoardObjectType = (typeof BOARD_OBJECT_TYPES)[number];

export const STICKY_FONTS = [
  { id: 'Caveat', label: 'Caveat (Handwritten)', cssFamily: '"Caveat", cursive', category: 'handwritten' },
  { id: 'Patrick Hand', label: 'Patrick Hand', cssFamily: '"Patrick Hand", cursive', category: 'handwritten' },
  { id: 'Indie Flower', label: 'Indie Flower', cssFamily: '"Indie Flower", cursive', category: 'handwritten' },
  { id: 'Nunito Sans', label: 'Nunito Sans (Clean)', cssFamily: '"Nunito Sans", sans-serif', category: 'modern' },
  { id: 'DM Sans', label: 'DM Sans (Modern)', cssFamily: '"DM Sans", sans-serif', category: 'modern' },
] as const;
export type StickyFontId = (typeof STICKY_FONTS)[number]['id'];

export const STICKY_COLORS = [
  { id: 'pastel-yellow', label: 'Pastel Yellow', hex: '#FEF3B8', textHex: '#26372C', neonHex: '#FFF176', neonTextHex: '#131A17' },
  { id: 'soft-pink', label: 'Soft Pink', hex: '#FCDCE4', textHex: '#26372C', neonHex: '#FF80AB', neonTextHex: '#131A17' },
  { id: 'sage-green', label: 'Sage Green', hex: '#D2E8D8', textHex: '#26372C', neonHex: '#69F0AE', neonTextHex: '#131A17' },
  { id: 'mint', label: 'Mint', hex: '#C3E1CD', textHex: '#26372C', neonHex: '#64FFDA', neonTextHex: '#131A17' },
  { id: 'lavender', label: 'Lavender', hex: '#E6DDF8', textHex: '#26372C', neonHex: '#B388FF', neonTextHex: '#131A17' },
  { id: 'light-blue', label: 'Light Blue', hex: '#D7ECFA', textHex: '#26372C', neonHex: '#80D8FF', neonTextHex: '#131A17' },
  { id: 'cream', label: 'Cream', hex: '#FAF5E4', textHex: '#26372C', neonHex: '#FFD180', neonTextHex: '#131A17' },
] as const;
export type StickyColorHex = string;

export interface BaseBoardObject {
  id: string;
  type: BoardObjectType;
  x: number;
  y: number;
  rotation: number;
  zIndex: number;
  version: number;
  createdBy: string;
  updatedAt: string;
}

export interface FreehandObject extends BaseBoardObject {
  type: 'freehand';
  points: number[];
  stroke: string;
  strokeWidth: number;
  opacity: number;
  isEraser?: boolean;
}

export interface StickyNoteObject extends BaseBoardObject {
  type: 'sticky';
  width: number;
  height: number;
  text: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  fontSize: number;
  cornerSeed: number;
}

export interface TextObject extends BaseBoardObject {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fill: string;
  width: number;
}

export interface RectObject extends BaseBoardObject {
  type: 'rect';
  width: number;
  height: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius: number;
}

export interface CircleObject extends BaseBoardObject {
  type: 'circle';
  radiusX: number;
  radiusY: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
}

export interface ArrowObject extends BaseBoardObject {
  type: 'arrow';
  points: number[];
  stroke: string;
  strokeWidth: number;
}

export interface LineObject extends BaseBoardObject {
  type: 'line';
  points: number[];
  stroke: string;
  strokeWidth: number;
}

export interface ImageObject extends BaseBoardObject {
  type: 'image';
  src: string;
  width: number;
  height: number;
  alt?: string;
}

export interface StickerObject extends BaseBoardObject {
  type: 'sticker';
  stickerId: string;
  width: number;
  height: number;
  label?: string;
}

export type BoardObject =
  | FreehandObject
  | StickyNoteObject
  | TextObject
  | RectObject
  | CircleObject
  | ArrowObject
  | LineObject
  | ImageObject
  | StickerObject;

export interface EmojiReactionEvent {
  id: string;
  roomId: string;
  participantId: string;
  displayName: string;
  color: string;
  emoji: string;
  x?: number;
  y?: number;
  createdAt: number;
}

export type ParticipantRole = 'host' | 'guest';

export interface ParticipantInfo {
  id: string;
  displayName: string;
  role: ParticipantRole;
  color: string;
  joinedAt: string;
  lastSeenAt: string;
  isOnline: boolean;
}

export interface CursorPresence {
  participantId: string;
  displayName: string;
  color: string;
  x: number;
  y: number;
  tool: ToolType;
  updatedAt: number;
}

export interface RoomSummary {
  id: string;
  name: string;
  theme: RoomThemeId;
  maxParticipants: number;
  participantCount: number;
  onlineCount: number;
  createdAt: string;
}

export interface PersonalPreferences {
  uiTheme: 'light' | 'dark';
  toolbarDensity: 'comfortable' | 'compact';
  textScale: 'normal' | 'large';
  reducedMotion: boolean;
  highContrastControls: boolean;
}

export type BoardOperationType =
  | 'OBJECT_ADD'
  | 'OBJECT_UPDATE'
  | 'OBJECT_DELETE'
  | 'BOARD_CLEAR'
  | 'THEME_CHANGE';

export interface BoardOperationPayloadMap {
  OBJECT_ADD: { object: BoardObject };
  OBJECT_UPDATE: {
    id: string;
    baseVersion: number;
    changes: Partial<BoardObject>;
  };
  OBJECT_DELETE: { id: string };
  BOARD_CLEAR: { reason?: string };
  THEME_CHANGE: { theme: RoomThemeId };
}

export interface BoardOperationMessage<T extends BoardOperationType = BoardOperationType> {
  operationId: string;
  roomId: string;
  type: T;
  payload: BoardOperationPayloadMap[T];
  actorId: string;
  sequenceNumber?: number;
  createdAt?: string;
}

export interface RoomSnapshot {
  room: RoomSummary;
  participants: ParticipantInfo[];
  objects: BoardObject[];
  latestSequence: number;
}
