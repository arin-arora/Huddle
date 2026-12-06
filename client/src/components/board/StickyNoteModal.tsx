import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { STICKY_COLORS, STICKY_FONTS, ROOM_THEME_CONFIGS, type RoomThemeId } from '@huddle/shared';

interface StickyNoteModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  roomTheme: RoomThemeId;
  initialText?: string;
  initialColor?: string;
  initialFont?: string;
  initialFontSize?: number;
  onSave: (data: {
    text: string;
    backgroundColor: string;
    textColor: string;
    fontFamily: string;
    fontSize: number;
  }) => void;
  onClose: () => void;
}

export const StickyNoteModal: React.FC<StickyNoteModalProps> = ({
  isOpen,
  mode,
  roomTheme,
  initialText = '',
  initialColor,
  initialFont,
  initialFontSize = 22,
  onSave,
  onClose,
}) => {
  const isDarkCanvas = ROOM_THEME_CONFIGS[roomTheme].isDarkCanvas;
  const cleanInitialText =
    initialText === 'Double-tap to write...' ? '' : initialText;
  const [text, setText] = useState(cleanInitialText);
  const [color, setColor] = useState(
    initialColor || (isDarkCanvas ? STICKY_COLORS[0].neonHex : STICKY_COLORS[0].hex),
  );
  const [fontFamily, setFontFamily] = useState(initialFont || 'Caveat');
  const [fontSize, setFontSize] = useState(initialFontSize);

  useEffect(() => {
    if (isOpen) {
      setText(cleanInitialText);
      setColor(initialColor || (isDarkCanvas ? STICKY_COLORS[0].neonHex : STICKY_COLORS[0].hex));
      setFontFamily(initialFont || 'Caveat');
      setFontSize(initialFontSize);
    }
  }, [isOpen, cleanInitialText, initialColor, initialFont, initialFontSize, isDarkCanvas]);

  if (!isOpen) return null;

  const selectedFontObj = STICKY_FONTS.find((f) => f.id === fontFamily) ?? STICKY_FONTS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      text: text.trim() || 'New note',
      backgroundColor: color,
      textColor: '#26372C',
      fontFamily,
      fontSize,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'create' ? 'Add sticky note' : 'Edit sticky note'}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#1D2621] border border-huddle-mint/70 dark:border-emerald-900/60 p-5 sm:p-6 shadow-soft max-h-[92dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-huddle-dark dark:text-stone-100">
            {mode === 'create' ? 'Write a sticky note' : 'Edit sticky note'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-huddle-muted hover:bg-huddle-cream dark:hover:bg-white/10"
            aria-label="Close sticky editor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tactile Preview Card */}
        <div
          className="rounded-lg p-4 shadow-sticky border border-black/10 transition-colors"
          style={{ backgroundColor: color }}
        >
          <textarea
            autoFocus
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write an idea, reminder, or doodle note..."
            className="w-full bg-transparent resize-none outline-none text-[#26372C] placeholder:text-[#26372C]/45"
            style={{
              fontFamily: selectedFontObj.cssFamily,
              fontSize: `${Math.min(Math.max(fontSize, 16), 30)}px`,
              lineHeight: 1.3,
            }}
          />
        </div>

        {/* Color Swatches */}
        <div className="mt-4">
          <span className="block text-xs font-extrabold uppercase tracking-wider text-huddle-muted dark:text-stone-400 mb-2">
            Paper Color
          </span>
          <div className="flex flex-wrap gap-2.5">
            {STICKY_COLORS.map((swatch) => {
              const hex = isDarkCanvas ? swatch.neonHex : swatch.hex;
              const active = color.toLowerCase() === hex.toLowerCase();
              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => setColor(hex)}
                  aria-label={swatch.label}
                  title={swatch.label}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-transform ${
                    active
                      ? 'border-huddle-forest scale-110 ring-2 ring-huddle-forest/30'
                      : 'border-black/15 hover:scale-105'
                  }`}
                  style={{ backgroundColor: hex }}
                >
                  {active && <Check className="w-4 h-4 text-huddle-forest" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Font & Size */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-huddle-muted dark:text-stone-400 mb-1.5">
              Font Style
            </label>
            <select
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-huddle-cream/70 dark:bg-white/10 border border-huddle-mint dark:border-white/10 text-sm font-semibold text-huddle-dark dark:text-stone-100"
            >
              {STICKY_FONTS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-huddle-muted dark:text-stone-400 mb-1.5">
              Text Size ({fontSize}px)
            </label>
            <div className="flex items-center gap-2 pt-1">
              {[16, 22, 28, 34].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontSize(sz)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold border ${
                    fontSize === sz
                      ? 'bg-huddle-forest text-white border-huddle-forest'
                      : 'bg-huddle-cream/70 dark:bg-white/10 text-huddle-dark dark:text-stone-200 border-huddle-mint dark:border-white/10'
                  }`}
                >
                  {sz === 16 ? 'S' : sz === 22 ? 'M' : sz === 28 ? 'L' : 'XL'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-huddle-cream dark:bg-white/10 text-huddle-dark dark:text-stone-200 font-bold text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-[2] py-3 rounded-xl bg-huddle-forest text-white font-bold text-sm hover:bg-huddle-secondary transition-colors"
          >
            {mode === 'create' ? 'Add to board' : 'Save note'}
          </button>
        </div>
      </form>
    </div>
  );
};
