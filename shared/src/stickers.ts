export const STICKER_CATEGORIES = [
  { id: 'hearts', label: 'Hearts & Love' },
  { id: 'emotions', label: 'Smiley & Emotions' },
  { id: 'sparkles', label: 'Stars & Sparkles' },
  { id: 'arrows', label: 'Arrows & Pointers' },
  { id: 'decorations', label: 'Cute Decorations' },
  { id: 'bubbles', label: 'Speech Bubbles' },
  { id: 'nature', label: 'Plants & Nature' },
  { id: 'doodles', label: 'Fun Doodles' },
] as const;

export type StickerCategoryId = (typeof STICKER_CATEGORIES)[number]['id'];

export interface StickerMetadata {
  id: string;
  name: string;
  category: StickerCategoryId;
  tags: string[];
  defaultWidth: number;
  defaultHeight: number;
}

export const STICKER_METADATA: StickerMetadata[] = [
  // Hearts & Love
  { id: 'heart-warm', name: 'Warm Heart', category: 'hearts', tags: ['love', 'heart', 'huddle', 'pink'], defaultWidth: 110, defaultHeight: 110 },
  { id: 'heart-double', name: 'Double Hearts', category: 'hearts', tags: ['love', 'hearts', 'connection'], defaultWidth: 120, defaultHeight: 110 },
  { id: 'heart-envelope', name: 'Love Note', category: 'hearts', tags: ['letter', 'mail', 'heart', 'note'], defaultWidth: 120, defaultHeight: 105 },
  { id: 'heart-badge', name: 'Cozy Hugs', category: 'hearts', tags: ['hug', 'heart', 'badge', 'care'], defaultWidth: 115, defaultHeight: 115 },
  { id: 'heart-arrow', name: 'Heart Arrow', category: 'hearts', tags: ['cupid', 'heart', 'arrow'], defaultWidth: 125, defaultHeight: 105 },
  { id: 'heart-hands', name: 'Sparkle Heart', category: 'hearts', tags: ['sparkle', 'heart', 'mint'], defaultWidth: 115, defaultHeight: 115 },

  // Smiley faces & emotions
  { id: 'face-happy', name: 'Big Smile', category: 'emotions', tags: ['happy', 'smiley', 'joy'], defaultWidth: 110, defaultHeight: 110 },
  { id: 'face-starry', name: 'Starry Eyes', category: 'emotions', tags: ['excited', 'wow', 'stars'], defaultWidth: 110, defaultHeight: 110 },
  { id: 'face-laugh', name: 'Laughing', category: 'emotions', tags: ['lol', 'funny', 'haha'], defaultWidth: 110, defaultHeight: 110 },
  { id: 'face-wink', name: 'Cozy Wink', category: 'emotions', tags: ['wink', 'playful', 'cheeky'], defaultWidth: 110, defaultHeight: 110 },
  { id: 'face-blush', name: 'Warm Blush', category: 'emotions', tags: ['sweet', 'blush', 'cute'], defaultWidth: 110, defaultHeight: 110 },
  { id: 'face-cool', name: 'Chill Shades', category: 'emotions', tags: ['cool', 'sunglasses', 'vibe'], defaultWidth: 115, defaultHeight: 110 },

  // Stars & sparkles
  { id: 'star-gold', name: 'Sunny Star', category: 'sparkles', tags: ['star', 'gold', 'win'], defaultWidth: 110, defaultHeight: 110 },
  { id: 'sparkle-trio', name: 'Sparkle Trio', category: 'sparkles', tags: ['sparkles', 'magic', 'shine'], defaultWidth: 115, defaultHeight: 115 },
  { id: 'star-shooting', name: 'Shooting Star', category: 'sparkles', tags: ['wish', 'comet', 'star'], defaultWidth: 130, defaultHeight: 105 },
  { id: 'sparkle-burst', name: 'Pop Burst', category: 'sparkles', tags: ['burst', 'yay', 'celebrate'], defaultWidth: 115, defaultHeight: 115 },
  { id: 'moon-crescent', name: 'Dreamy Moon', category: 'sparkles', tags: ['moon', 'night', 'cozy'], defaultWidth: 110, defaultHeight: 110 },
  { id: 'crown-sparkle', name: 'Little Crown', category: 'sparkles', tags: ['crown', 'vip', 'winner'], defaultWidth: 120, defaultHeight: 105 },

  // Arrows & pointers
  { id: 'arrow-curly', name: 'Curly Arrow', category: 'arrows', tags: ['arrow', 'point', 'loop'], defaultWidth: 130, defaultHeight: 100 },
  { id: 'arrow-bold', name: 'Mint Pointer', category: 'arrows', tags: ['arrow', 'right', 'next'], defaultWidth: 130, defaultHeight: 90 },
  { id: 'arrow-loop', name: 'Loop Arrow', category: 'arrows', tags: ['swirl', 'arrow', 'back'], defaultWidth: 125, defaultHeight: 105 },
  { id: 'pointer-pin', name: 'Look Here Pin', category: 'arrows', tags: ['pin', 'map', 'spot'], defaultWidth: 105, defaultHeight: 120 },
  { id: 'arrow-up', name: 'Upward Swoop', category: 'arrows', tags: ['up', 'growth', 'arrow'], defaultWidth: 110, defaultHeight: 125 },
  { id: 'pointer-target', name: 'Bullseye', category: 'arrows', tags: ['target', 'goal', 'focus'], defaultWidth: 115, defaultHeight: 115 },

  // Cute decorations
  { id: 'deco-tape', name: 'Washi Tape', category: 'decorations', tags: ['tape', 'scrapbook', 'paper'], defaultWidth: 135, defaultHeight: 65 },
  { id: 'deco-clip', name: 'Paperclip', category: 'decorations', tags: ['clip', 'office', 'note'], defaultWidth: 95, defaultHeight: 120 },
  { id: 'deco-bow', name: 'Ribbon Bow', category: 'decorations', tags: ['bow', 'cute', 'gift'], defaultWidth: 120, defaultHeight: 100 },
  { id: 'deco-rainbow', name: 'Pastel Rainbow', category: 'decorations', tags: ['rainbow', 'happy', 'colors'], defaultWidth: 135, defaultHeight: 95 },
  { id: 'deco-coffee', name: 'Cozy Mug', category: 'decorations', tags: ['coffee', 'tea', 'break'], defaultWidth: 110, defaultHeight: 115 },
  { id: 'deco-camera', name: 'Instant Snap', category: 'decorations', tags: ['photo', 'polaroid', 'camera'], defaultWidth: 120, defaultHeight: 115 },

  // Speech bubbles
  { id: 'bubble-yes', name: 'YES! Bubble', category: 'bubbles', tags: ['yes', 'agree', 'chat'], defaultWidth: 135, defaultHeight: 105 },
  { id: 'bubble-lol', name: 'LOL! Cloud', category: 'bubbles', tags: ['lol', 'funny', 'bubble'], defaultWidth: 135, defaultHeight: 105 },
  { id: 'bubble-love', name: 'Heart Chat', category: 'bubbles', tags: ['love', 'reply', 'bubble'], defaultWidth: 125, defaultHeight: 110 },
  { id: 'bubble-idea', name: 'Aha! Bubble', category: 'bubbles', tags: ['idea', 'aha', 'think'], defaultWidth: 130, defaultHeight: 110 },
  { id: 'bubble-wow', name: 'WOW! Pop', category: 'bubbles', tags: ['wow', 'amazed', 'pop'], defaultWidth: 135, defaultHeight: 110 },
  { id: 'bubble-dots', name: 'Thinking...', category: 'bubbles', tags: ['chat', 'typing', 'dots'], defaultWidth: 125, defaultHeight: 105 },

  // Plants & nature
  { id: 'nature-plant', name: 'Potted Plant', category: 'nature', tags: ['plant', 'pot', 'green'], defaultWidth: 110, defaultHeight: 125 },
  { id: 'nature-sprout', name: 'Little Sprout', category: 'nature', tags: ['leaf', 'grow', 'fresh'], defaultWidth: 110, defaultHeight: 115 },
  { id: 'nature-daisy', name: 'Daisy Bloom', category: 'nature', tags: ['flower', 'daisy', 'spring'], defaultWidth: 115, defaultHeight: 115 },
  { id: 'nature-sun', name: 'Warm Sun', category: 'nature', tags: ['sun', 'sunny', 'morning'], defaultWidth: 115, defaultHeight: 115 },
  { id: 'nature-cloud', name: 'Fluffy Cloud', category: 'nature', tags: ['cloud', 'sky', 'calm'], defaultWidth: 130, defaultHeight: 95 },
  { id: 'nature-shroom', name: 'Cute Mushroom', category: 'nature', tags: ['mushroom', 'forest', 'nature'], defaultWidth: 110, defaultHeight: 115 },

  // Fun doodles
  { id: 'doodle-bulb', name: 'Bright Idea', category: 'doodles', tags: ['idea', 'bulb', 'brainstorm'], defaultWidth: 110, defaultHeight: 125 },
  { id: 'doodle-bolt', name: 'Energy Bolt', category: 'doodles', tags: ['lightning', 'fast', 'energy'], defaultWidth: 105, defaultHeight: 120 },
  { id: 'doodle-music', name: 'Music Note', category: 'doodles', tags: ['music', 'song', 'vibe'], defaultWidth: 110, defaultHeight: 115 },
  { id: 'doodle-trophy', name: 'Tiny Trophy', category: 'doodles', tags: ['win', 'goal', 'celebrate'], defaultWidth: 115, defaultHeight: 120 },
  { id: 'doodle-check', name: 'Done Check', category: 'doodles', tags: ['done', 'check', 'approve'], defaultWidth: 110, defaultHeight: 110 },
  { id: 'doodle-rocket', name: 'Mini Rocket', category: 'doodles', tags: ['launch', 'startup', 'ship'], defaultWidth: 115, defaultHeight: 125 },
];

export const REACTION_EMOJIS = ['❤️', '😂', '🔥', '👏', '✨', '👀'] as const;
export type ReactionEmoji = (typeof REACTION_EMOJIS)[number];
