import type { RoomThemeId } from './types';

export interface RoomThemeConfig {
  id: RoomThemeId;
  name: string;
  tagline: string;
  canvasBg: string;
  patternType: 'dots' | 'grid' | 'paper' | 'sketch';
  patternColor: string;
  defaultStroke: string;
  defaultTextColor: string;
  defaultStickyBg: string;
  defaultStickyFont: string;
  accentColor: string;
  isDarkCanvas: boolean;
  swatchColors: [string, string, string];
}

export const ROOM_THEME_CONFIGS: Record<RoomThemeId, RoomThemeConfig> = {
  scrapbook: {
    id: 'scrapbook',
    name: 'Scrapbook',
    tagline: 'Warm paper, soft pastels & handwritten notes',
    canvasBg: '#FBF6EA',
    patternType: 'paper',
    patternColor: 'rgba(130, 185, 154, 0.25)',
    defaultStroke: '#26372C',
    defaultTextColor: '#26372C',
    defaultStickyBg: '#FEF3B8',
    defaultStickyFont: 'Caveat',
    accentColor: '#347A58',
    isDarkCanvas: false,
    swatchColors: ['#FBF6EA', '#FEF3B8', '#FCDCE4'],
  },
  minimal: {
    id: 'minimal',
    name: 'Minimal',
    tagline: 'Clean cream & white with crisp focus',
    canvasBg: '#FFFFFF',
    patternType: 'grid',
    patternColor: 'rgba(38, 55, 44, 0.06)',
    defaultStroke: '#24553C',
    defaultTextColor: '#26372C',
    defaultStickyBg: '#FAF5E4',
    defaultStickyFont: 'Nunito Sans',
    accentColor: '#24553C',
    isDarkCanvas: false,
    swatchColors: ['#FFFFFF', '#F6F3E9', '#24553C'],
  },
  neon: {
    id: 'neon',
    name: 'Neon',
    tagline: 'Deep midnight canvas with bright high-contrast notes',
    canvasBg: '#131A17',
    patternType: 'dots',
    patternColor: 'rgba(130, 185, 154, 0.16)',
    defaultStroke: '#64FFDA',
    defaultTextColor: '#F4FBF7',
    defaultStickyBg: '#FFF176',
    defaultStickyFont: 'DM Sans',
    accentColor: '#64FFDA',
    isDarkCanvas: true,
    swatchColors: ['#131A17', '#64FFDA', '#FF80AB'],
  },
  doodle: {
    id: 'doodle',
    name: 'Doodle',
    tagline: 'Playful sage-cream canvas made for sketching',
    canvasBg: '#F1F7F2',
    patternType: 'sketch',
    patternColor: 'rgba(52, 122, 88, 0.16)',
    defaultStroke: '#24553C',
    defaultTextColor: '#26372C',
    defaultStickyBg: '#D7ECFA',
    defaultStickyFont: 'Patrick Hand',
    accentColor: '#347A58',
    isDarkCanvas: false,
    swatchColors: ['#F1F7F2', '#C3E1CD', '#D7ECFA'],
  },
};

export const PARTICIPANT_COLORS = [
  '#24553C',
  '#D96B52',
  '#3B7EA1',
  '#8C5E9B',
  '#C48A28',
  '#347A58',
] as const;

export const MAX_ROOM_PARTICIPANTS = 6;
