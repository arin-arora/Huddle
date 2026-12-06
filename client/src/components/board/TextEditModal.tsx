import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { STICKY_FONTS } from '@huddle/shared';

interface TextEditModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  initialText?: string;
  initialColor?: string;
  initialFont?: string;
  initialFontSize?: number;
  onSave: (data: {
    text: string;
    fill: string;
    fontFamily: string;
    fontSize: number;
  }) => void;
  onClose: () => void;
}

const TEXT_COLORS = ['#26372C', '#24553C', '#D96B52', '#3B7EA1', '#8C5E9B', '#F4FBF7'];

export const TextEditModal: React.FC<TextEditModalProps> = ({
  isOpen,
  mode,
  initialText = '',
  initialColor = '#26372C',
  initialFont = 'Nunito Sans',
  initialFontSize = 22,
  onSave,
  onClose,
}) => {
  const [text, setText] = useState(initialText);
  const [fill, setFill] = useState(initialColor);
  const [fontFamily, setFontFamily] = useState(initialFont);
  const [fontSize, setFontSize] = useState(initialFontSize);

  useEffect(() => {
    if (isOpen) {
      setText(initialText);
      setFill(initialColor);
      setFontFamily(initialFont);
      setFontSize(initialFontSize);
    }
  }, [isOpen, initialText, initialColor, initialFont, initialFontSize]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = text.trim();
    if (!cleaned) {
      onClose();
      return;
    }
    onSave({ text: cleaned, fill, fontFamily, fontSize });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'create' ? 'Add text' : 'Edit text'}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#1D2621] border border-huddle-mint/70 dark:border-emerald-900/60 p-5 sm:p-6 shadow-soft"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-huddle-dark dark:text-stone-100">
            {mode === 'create' ? 'Add text' : 'Edit text'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-huddle-muted hover:bg-huddle-cream dark:hover:bg-white/10"
            aria-label="Close text editor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <textarea
          autoFocus
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type something..."
          className="w-full p-3.5 rounded-xl bg-huddle-cream/70 dark:bg-white/10 border border-huddle-mint dark:border-white/10 text-base text-huddle-dark dark:text-stone-100 outline-none focus:ring-2 focus:ring-huddle-secondary"
        />

        <div className="mt-4 flex flex-wrap gap-2">
          {TEXT_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFill(c)}
              className={`w-8 h-8 rounded-full border ${
                fill === c ? 'ring-2 ring-huddle-forest scale-110' : 'border-black/15'
              }`}
              style={{ backgroundColor: c }}
              aria-label={`Text color ${c}`}
            />
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <select
            value={fontFamily}
            onChange={(e) => setFontFamily(e.target.value)}
            className="px-3 py-2 rounded-xl bg-huddle-cream/70 dark:bg-white/10 border border-huddle-mint dark:border-white/10 text-sm font-semibold text-huddle-dark dark:text-stone-100"
          >
            {STICKY_FONTS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>

          <select
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-huddle-cream/70 dark:bg-white/10 border border-huddle-mint dark:border-white/10 text-sm font-semibold text-huddle-dark dark:text-stone-100"
          >
            {[16, 20, 24, 32, 42].map((sz) => (
              <option key={sz} value={sz}>
                {sz}px
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-huddle-cream dark:bg-white/10 text-huddle-dark dark:text-stone-200 font-bold text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-[2] py-2.5 rounded-xl bg-huddle-forest text-white font-bold text-sm hover:bg-huddle-secondary transition-colors"
          >
            Save text
          </button>
        </div>
      </form>
    </div>
  );
};
