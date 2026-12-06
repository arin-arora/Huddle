import { z } from 'zod';
import { ROOM_THEMES, BOARD_OBJECT_TYPES, TOOL_TYPES } from './types';

export const roomThemeSchema = z.enum(ROOM_THEMES);
export const toolTypeSchema = z.enum(TOOL_TYPES);
export const boardObjectTypeSchema = z.enum(BOARD_OBJECT_TYPES);

export const displayNameSchema = z
  .string()
  .trim()
  .min(1, 'Please enter a display name')
  .max(32, 'Display name must be 32 characters or fewer');

export const roomNameSchema = z
  .string()
  .trim()
  .min(1, 'Please give your room a name')
  .max(60, 'Room name must be 60 characters or fewer');

export const createRoomRequestSchema = z.object({
  displayName: displayNameSchema,
  roomName: roomNameSchema,
  theme: roomThemeSchema.default('scrapbook'),
});

export const joinRoomRequestSchema = z.object({
  displayName: displayNameSchema,
  inviteCode: z.string().trim().min(6, 'Invalid invitation code').max(128),
  guestSessionId: z.string().trim().min(8).max(128).optional(),
});

const baseObjectSchema = z.object({
  id: z.string().min(1).max(80),
  type: boardObjectTypeSchema,
  x: z.number().finite(),
  y: z.number().finite(),
  rotation: z.number().finite().default(0),
  zIndex: z.number().int().min(0).default(1),
  version: z.number().int().min(1).default(1),
  createdBy: z.string().min(1).max(80),
  updatedAt: z.string(),
});

export const freehandObjectSchema = baseObjectSchema.extend({
  type: z.literal('freehand'),
  points: z.array(z.number().finite()).min(2).max(20000),
  stroke: z.string().max(40),
  strokeWidth: z.number().min(1).max(80),
  opacity: z.number().min(0.05).max(1).default(1),
  isEraser: z.boolean().optional(),
});

export const stickyNoteObjectSchema = baseObjectSchema.extend({
  type: z.literal('sticky'),
  width: z.number().min(80).max(1200),
  height: z.number().min(80).max(1200),
  text: z.string().max(4000),
  backgroundColor: z.string().max(40),
  textColor: z.string().max(40),
  fontFamily: z.string().max(80),
  fontSize: z.number().min(10).max(72),
  cornerSeed: z.number().finite().default(1),
});

export const textObjectSchema = baseObjectSchema.extend({
  type: z.literal('text'),
  text: z.string().max(4000),
  fontFamily: z.string().max(80),
  fontSize: z.number().min(10).max(140),
  fill: z.string().max(40),
  width: z.number().min(40).max(2000),
});

export const rectObjectSchema = baseObjectSchema.extend({
  type: z.literal('rect'),
  width: z.number().min(4).max(4000),
  height: z.number().min(4).max(4000),
  fill: z.string().max(40),
  stroke: z.string().max(40),
  strokeWidth: z.number().min(0).max(40),
  cornerRadius: z.number().min(0).max(120).default(10),
});

export const circleObjectSchema = baseObjectSchema.extend({
  type: z.literal('circle'),
  radiusX: z.number().min(4).max(2000),
  radiusY: z.number().min(4).max(2000),
  fill: z.string().max(40),
  stroke: z.string().max(40),
  strokeWidth: z.number().min(0).max(40),
});

export const arrowObjectSchema = baseObjectSchema.extend({
  type: z.literal('arrow'),
  points: z.array(z.number().finite()).length(4),
  stroke: z.string().max(40),
  strokeWidth: z.number().min(1).max(40),
});

export const lineObjectSchema = baseObjectSchema.extend({
  type: z.literal('line'),
  points: z.array(z.number().finite()).length(4),
  stroke: z.string().max(40),
  strokeWidth: z.number().min(1).max(40),
});

export const imageObjectSchema = baseObjectSchema.extend({
  type: z.literal('image'),
  src: z.string().min(1).max(1000),
  width: z.number().min(16).max(4000),
  height: z.number().min(16).max(4000),
  alt: z.string().max(200).optional(),
});

export const stickerObjectSchema = baseObjectSchema.extend({
  type: z.literal('sticker'),
  stickerId: z.string().min(1).max(80),
  width: z.number().min(24).max(1500),
  height: z.number().min(24).max(1500),
  label: z.string().max(80).optional(),
});

export const boardObjectSchema = z.discriminatedUnion('type', [
  freehandObjectSchema,
  stickyNoteObjectSchema,
  textObjectSchema,
  rectObjectSchema,
  circleObjectSchema,
  arrowObjectSchema,
  lineObjectSchema,
  imageObjectSchema,
  stickerObjectSchema,
]);

export const boardOperationSchema = z.discriminatedUnion('type', [
  z.object({
    operationId: z.string().min(4).max(100),
    roomId: z.string().min(4).max(80),
    type: z.literal('OBJECT_ADD'),
    payload: z.object({ object: boardObjectSchema }),
    actorId: z.string().min(1).max(80),
  }),
  z.object({
    operationId: z.string().min(4).max(100),
    roomId: z.string().min(4).max(80),
    type: z.literal('OBJECT_UPDATE'),
    payload: z.object({
      id: z.string().min(1).max(80),
      baseVersion: z.number().int().min(1),
      changes: z.record(z.unknown()),
    }),
    actorId: z.string().min(1).max(80),
  }),
  z.object({
    operationId: z.string().min(4).max(100),
    roomId: z.string().min(4).max(80),
    type: z.literal('OBJECT_DELETE'),
    payload: z.object({ id: z.string().min(1).max(80) }),
    actorId: z.string().min(1).max(80),
  }),
  z.object({
    operationId: z.string().min(4).max(100),
    roomId: z.string().min(4).max(80),
    type: z.literal('BOARD_CLEAR'),
    payload: z.object({ reason: z.string().max(120).optional() }),
    actorId: z.string().min(1).max(80),
  }),
  z.object({
    operationId: z.string().min(4).max(100),
    roomId: z.string().min(4).max(80),
    type: z.literal('THEME_CHANGE'),
    payload: z.object({ theme: roomThemeSchema }),
    actorId: z.string().min(1).max(80),
  }),
]);

export const cursorMoveSchema = z.object({
  roomId: z.string().min(4).max(80),
  x: z.number().finite(),
  y: z.number().finite(),
  tool: toolTypeSchema,
});

export const reactionSendSchema = z.object({
  roomId: z.string().min(4).max(80),
  emoji: z.string().min(1).max(16),
  x: z.number().finite().optional(),
  y: z.number().finite().optional(),
});
