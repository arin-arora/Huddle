import React, { useRef, useState } from 'react';
import {
  MousePointer2,
  Hand,
  Pencil,
  Eraser,
  StickyNote,
  Plus,
  Type,
  Square,
  Circle,
  ArrowUpRight,
  Minus,
  Image as ImageIcon,
  SlidersHorizontal,
  Sticker,
  X,
} from 'lucide-react';
import type { ToolType } from '@huddle/shared';
import { useBoardStore } from '../../store/boardStore';

interface MobileBottomToolbarProps {
  onQuickAddSticky: () => void;
  onQuickAddText: () => void;
  onOpenStickerLibrary: () => void;
  onImageFileSelected: (file: File) => void;
  onOpenPropertiesSheet: () => void;
  hasSelection: boolean;
}

export const MobileBottomToolbar: React.FC<MobileBottomToolbarProps> = ({
  onQuickAddSticky,
  onQuickAddText,
  onOpenStickerLibrary,
  onImageFileSelected,
  onOpenPropertiesSheet,
  hasSelection,
}) => {
  const [plusOpen, setPlusOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { activeTool, setActiveTool } = useBoardStore();

  const pickTool = (tool: ToolType) => {
    setActiveTool(tool);
    setPlusOpen(false);
  };

  return (
    <div className="md:hidden fixed bottom-3 inset-x-3 z-30 flex flex-col items-center pointer-events-none">
      {/* Expandable "+" Creation Menu */}
      {plusOpen && (
        <div className="pointer-events-auto mb-2.5 w-full max-w-sm rounded-2xl bg-white dark:bg-[#1D2621] border border-huddle-mint dark:border-emerald-900/60 shadow-soft p-3">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-huddle-muted dark:text-stone-400">
              Add to Huddle
            </span>
            <button
              type="button"
              onClick={() => setPlusOpen(false)}
              className="p-1 text-huddle-muted"
              aria-label="Close add menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setPlusOpen(false);
                onQuickAddSticky();
              }}
              className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl bg-[#FEF3B8]/80 text-[#26372C] font-bold text-xs"
            >
              <StickyNote className="w-5 h-5" />
              Sticky Note
            </button>

            <button
              type="button"
              onClick={() => {
                setPlusOpen(false);
                onQuickAddText();
              }}
              className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl bg-huddle-mint/50 text-huddle-forest font-bold text-xs"
            >
              <Type className="w-5 h-5" />
              Text
            </button>

            <button
              type="button"
              onClick={() => {
                setPlusOpen(false);
                fileInputRef.current?.click();
              }}
              className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl bg-huddle-cream text-huddle-dark font-bold text-xs"
            >
              <ImageIcon className="w-5 h-5" />
              Photo
            </button>

            <button
              type="button"
              onClick={() => pickTool('rect')}
              className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-huddle-cream/70 dark:bg-white/10 text-huddle-dark dark:text-stone-200 font-semibold text-xs"
            >
              <Square className="w-4 h-4" />
              Rectangle
            </button>
            <button
              type="button"
              onClick={() => pickTool('circle')}
              className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-huddle-cream/70 dark:bg-white/10 text-huddle-dark dark:text-stone-200 font-semibold text-xs"
            >
              <Circle className="w-4 h-4" />
              Circle
            </button>
            <button
              type="button"
              onClick={() => pickTool('arrow')}
              className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-huddle-cream/70 dark:bg-white/10 text-huddle-dark dark:text-stone-200 font-semibold text-xs"
            >
              <ArrowUpRight className="w-4 h-4" />
              Arrow
            </button>
            <button
              type="button"
              onClick={() => {
                setPlusOpen(false);
                onOpenStickerLibrary();
              }}
              className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-[#FCDCE4]/60 text-[#26372C] font-bold text-xs"
            >
              <Sticker className="w-4 h-4" />
              Stickers
            </button>
            <button
              type="button"
              onClick={() => pickTool('line')}
              className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-huddle-cream/70 dark:bg-white/10 text-huddle-dark dark:text-stone-200 font-semibold text-xs col-span-2"
            >
              <Minus className="w-4 h-4" />
              Line
            </button>
          </div>
        </div>
      )}

      {/* Main Floating Touch Dock */}
      <div className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-2 rounded-2xl bg-white/95 dark:bg-[#1D2621]/95 border border-huddle-mint dark:border-emerald-900/60 shadow-soft">
        <button
          type="button"
          onClick={() => pickTool('select')}
          aria-label="Select"
          className={`w-10 h-11 rounded-xl flex items-center justify-center transition-colors ${
            activeTool === 'select'
              ? 'bg-huddle-forest text-white'
              : 'text-huddle-dark dark:text-stone-200'
          }`}
        >
          <MousePointer2 className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => pickTool('hand')}
          aria-label="Hand / Pan"
          className={`w-10 h-11 rounded-xl flex items-center justify-center transition-colors ${
            activeTool === 'hand'
              ? 'bg-huddle-forest text-white'
              : 'text-huddle-dark dark:text-stone-200'
          }`}
        >
          <Hand className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => pickTool('freehand')}
          aria-label="Draw"
          className={`w-10 h-11 rounded-xl flex items-center justify-center transition-colors ${
            activeTool === 'freehand'
              ? 'bg-huddle-forest text-white'
              : 'text-huddle-dark dark:text-stone-200'
          }`}
        >
          <Pencil className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => setPlusOpen((v) => !v)}
          aria-label="Add object"
          className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold transition-transform ${
            plusOpen
              ? 'bg-huddle-secondary text-white rotate-45'
              : 'bg-huddle-forest text-white'
          }`}
        >
          <Plus className="w-6 h-6" />
        </button>

        <button
          type="button"
          onClick={() => pickTool('eraser')}
          aria-label="Eraser"
          className={`w-10 h-11 rounded-xl flex items-center justify-center transition-colors ${
            activeTool === 'eraser'
              ? 'bg-huddle-forest text-white'
              : 'text-huddle-dark dark:text-stone-200'
          }`}
        >
          <Eraser className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onOpenPropertiesSheet}
          aria-label="Style and object properties"
          className={`w-10 h-11 rounded-xl flex items-center justify-center transition-colors ${
            hasSelection
              ? 'bg-huddle-mint text-huddle-forest'
              : 'text-huddle-dark dark:text-stone-200'
          }`}
        >
          <SlidersHorizontal className="w-5 h-5" />
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onImageFileSelected(file);
          e.target.value = '';
        }}
      />
    </div>
  );
};
