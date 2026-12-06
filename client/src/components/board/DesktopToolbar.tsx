import React, { useRef } from 'react';
import {
  MousePointer2,
  Hand,
  Pencil,
  Eraser,
  StickyNote,
  Type,
  Square,
  Circle,
  ArrowUpRight,
  Minus,
  Image as ImageIcon,
  Sticker,
} from 'lucide-react';
import type { ToolType } from '@huddle/shared';
import { useBoardStore } from '../../store/boardStore';
import { usePreferencesStore } from '../../store/preferencesStore';

interface DesktopToolbarProps {
  onImageFileSelected: (file: File) => void;
  stickerLibraryOpen: boolean;
  onToggleStickerLibrary: () => void;
}

const TOOL_ITEMS: { id: ToolType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'select', label: 'Select & Move (V)', icon: MousePointer2 },
  { id: 'hand', label: 'Hand / Pan (H)', icon: Hand },
  { id: 'freehand', label: 'Freehand Draw (P)', icon: Pencil },
  { id: 'eraser', label: 'Eraser (E)', icon: Eraser },
  { id: 'sticky', label: 'Sticky Note (S)', icon: StickyNote },
  { id: 'text', label: 'Text (T)', icon: Type },
  { id: 'rect', label: 'Rectangle (R)', icon: Square },
  { id: 'circle', label: 'Circle (C)', icon: Circle },
  { id: 'arrow', label: 'Arrow (A)', icon: ArrowUpRight },
  { id: 'line', label: 'Line (L)', icon: Minus },
];

export const DesktopToolbar: React.FC<DesktopToolbarProps> = ({
  onImageFileSelected,
  stickerLibraryOpen,
  onToggleStickerLibrary,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { activeTool, setActiveTool } = useBoardStore();
  const { toolbarDensity, highContrastControls } = usePreferencesStore();

  const compact = toolbarDensity === 'compact';

  return (
    <aside
      aria-label="Drawing tools"
      className={`hidden md:flex flex-col items-center gap-1.5 bg-white/95 dark:bg-[#1D2621]/95 border rounded-2xl shadow-card ${compact ? 'p-1.5' : 'p-2'
        } ${highContrastControls
          ? 'border-huddle-forest dark:border-huddle-mint'
          : 'border-huddle-mint/80 dark:border-emerald-900/60'
        }`}
    >
      {TOOL_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeTool === item.id;
        return (
          <button
            key={item.id}
            type="button"
            title={item.label}
            aria-label={item.label}
            aria-pressed={active}
            onClick={() => setActiveTool(item.id)}
            className={`${compact ? 'w-9 h-9' : 'w-11 h-11'} rounded-xl flex items-center justify-center transition-colors ${active
              ? 'bg-huddle-forest text-white shadow-sm'
              : 'text-huddle-dark dark:text-stone-200 hover:bg-huddle-mint/45 dark:hover:bg-white/10'
              }`}
          >
            <Icon className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
          </button>
        );
      })}

      <div className="w-6 h-px bg-huddle-mint dark:bg-white/10 my-0.5" />

      <button
        type="button"
        title="Sticker Library"
        aria-label="Sticker Library"
        aria-pressed={stickerLibraryOpen}
        onClick={onToggleStickerLibrary}
        className={`${compact ? 'w-9 h-9' : 'w-11 h-11'} rounded-xl flex items-center justify-center transition-colors ${stickerLibraryOpen
          ? 'bg-huddle-forest text-white shadow-sm'
          : 'text-huddle-dark dark:text-stone-200 hover:bg-huddle-mint/45 dark:hover:bg-white/10'
          }`}
      >
        <Sticker className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
      </button>

      <button
        type="button"
        title="Upload Image"
        aria-label="Upload Image"
        onClick={() => fileInputRef.current?.click()}
        className={`${compact ? 'w-9 h-9' : 'w-11 h-11'} rounded-xl flex items-center justify-center text-huddle-dark dark:text-stone-200 hover:bg-huddle-mint/45 dark:hover:bg-white/10 transition-colors`}
      >
        <ImageIcon className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
      </button>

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
    </aside>
  );
};
