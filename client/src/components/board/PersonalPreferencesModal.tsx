import React from 'react';
import { X, Sun, Moon, LayoutGrid, Type, Eye } from 'lucide-react';
import { usePreferencesStore } from '../../store/preferencesStore';

interface PersonalPreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PersonalPreferencesModal: React.FC<PersonalPreferencesModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    uiTheme,
    toolbarDensity,
    textScale,
    reducedMotion,
    highContrastControls,
    setUiTheme,
    setToolbarDensity,
    setTextScale,
    setReducedMotion,
    setHighContrastControls,
  } = usePreferencesStore();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prefs-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#1D2621] border border-huddle-mint/70 dark:border-emerald-900/60 p-6 shadow-soft max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <h3 id="prefs-title" className="text-lg font-extrabold text-huddle-dark dark:text-stone-100">
              Personal Preferences
            </h3>
            <p className="text-xs text-huddle-muted dark:text-stone-400 mt-0.5">
              Only affects your screen — never changes the shared board.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-huddle-muted hover:bg-huddle-cream dark:hover:bg-white/10"
            aria-label="Close preferences"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {/* App Interface Mode */}
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-huddle-muted dark:text-stone-400 flex items-center gap-1.5 mb-2">
              <Sun className="w-3.5 h-3.5" /> App Interface
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setUiTheme('light')}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold border transition-colors ${
                  uiTheme === 'light'
                    ? 'bg-huddle-forest text-white border-huddle-forest'
                    : 'bg-huddle-cream/70 dark:bg-white/5 text-huddle-dark dark:text-stone-200 border-huddle-mint/60 dark:border-white/10'
                }`}
              >
                <Sun className="w-4 h-4" /> Light UI
              </button>
              <button
                type="button"
                onClick={() => setUiTheme('dark')}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold border transition-colors ${
                  uiTheme === 'dark'
                    ? 'bg-huddle-forest text-white border-huddle-forest'
                    : 'bg-huddle-cream/70 dark:bg-white/5 text-huddle-dark dark:text-stone-200 border-huddle-mint/60 dark:border-white/10'
                }`}
              >
                <Moon className="w-4 h-4" /> Dark UI
              </button>
            </div>
          </div>

          {/* Toolbar Density */}
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-huddle-muted dark:text-stone-400 flex items-center gap-1.5 mb-2">
              <LayoutGrid className="w-3.5 h-3.5" /> Toolbar Density
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['comfortable', 'compact'] as const).map((density) => (
                <button
                  key={density}
                  type="button"
                  onClick={() => setToolbarDensity(density)}
                  className={`py-2.5 rounded-xl text-sm font-bold border capitalize transition-colors ${
                    toolbarDensity === density
                      ? 'bg-huddle-forest text-white border-huddle-forest'
                      : 'bg-huddle-cream/70 dark:bg-white/5 text-huddle-dark dark:text-stone-200 border-huddle-mint/60 dark:border-white/10'
                  }`}
                >
                  {density}
                </button>
              ))}
            </div>
          </div>

          {/* Text Scaling */}
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-huddle-muted dark:text-stone-400 flex items-center gap-1.5 mb-2">
              <Type className="w-3.5 h-3.5" /> Interface Text Scale
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['normal', 'large'] as const).map((scale) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => setTextScale(scale)}
                  className={`py-2.5 rounded-xl text-sm font-bold border capitalize transition-colors ${
                    textScale === scale
                      ? 'bg-huddle-forest text-white border-huddle-forest'
                      : 'bg-huddle-cream/70 dark:bg-white/5 text-huddle-dark dark:text-stone-200 border-huddle-mint/60 dark:border-white/10'
                  }`}
                >
                  {scale === 'normal' ? 'Standard' : 'Larger Text'}
                </button>
              ))}
            </div>
          </div>

          {/* Accessibility Toggles */}
          <div className="pt-2 border-t border-huddle-mint/50 dark:border-white/10 space-y-3">
            <label className="text-xs font-extrabold uppercase tracking-wider text-huddle-muted dark:text-stone-400 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" /> Accessibility
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-sm font-semibold text-huddle-dark dark:text-stone-200">
                Reduced motion
              </span>
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
                className="w-5 h-5 accent-huddle-forest rounded"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-sm font-semibold text-huddle-dark dark:text-stone-200">
                High-contrast tool outlines
              </span>
              <input
                type="checkbox"
                checked={highContrastControls}
                onChange={(e) => setHighContrastControls(e.target.checked)}
                className="w-5 h-5 accent-huddle-forest rounded"
              />
            </label>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full py-3 rounded-xl bg-huddle-forest text-white font-bold text-sm hover:bg-huddle-secondary transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  );
};
