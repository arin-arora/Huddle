import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PersonalPreferences } from '@huddle/shared';

interface PreferencesState extends PersonalPreferences {
  setUiTheme: (uiTheme: 'light' | 'dark') => void;
  setToolbarDensity: (toolbarDensity: 'comfortable' | 'compact') => void;
  setTextScale: (textScale: 'normal' | 'large') => void;
  setReducedMotion: (reducedMotion: boolean) => void;
  setHighContrastControls: (highContrastControls: boolean) => void;
  resetPreferences: () => void;
}

const DEFAULT_PREFERENCES: PersonalPreferences = {
  uiTheme: 'light',
  toolbarDensity: 'comfortable',
  textScale: 'normal',
  reducedMotion: false,
  highContrastControls: false,
};

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFERENCES,
      setUiTheme: (uiTheme) => set({ uiTheme }),
      setToolbarDensity: (toolbarDensity) => set({ toolbarDensity }),
      setTextScale: (textScale) => set({ textScale }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setHighContrastControls: (highContrastControls) => set({ highContrastControls }),
      resetPreferences: () => set(DEFAULT_PREFERENCES),
    }),
    {
      name: 'huddle-personal-preferences',
    },
  ),
);
