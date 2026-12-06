import React, { useMemo, useState } from 'react';
import {
  Search,
  X,
  Heart,
  Smile,
  Sparkles,
  MousePointerClick,
  Paperclip,
  MessageCircle,
  Sprout,
  Zap,
} from 'lucide-react';
import {
  STICKER_CATEGORIES,
  STICKER_METADATA,
  type StickerCategoryId,
  type StickerMetadata,
} from '@huddle/shared';
import { getStickerDataUri } from '../../lib/stickerCatalog';

interface StickerLibraryProps {
  isOpen: boolean;
  onClose: () => void;
  onPlaceSticker: (sticker: StickerMetadata, mode: 'place' | 'tap-to-place') => void;
}

const CATEGORY_ICONS: Record<StickerCategoryId, React.ComponentType<{ className?: string }>> = {
  hearts: Heart,
  emotions: Smile,
  sparkles: Sparkles,
  arrows: MousePointerClick,
  decorations: Paperclip,
  bubbles: MessageCircle,
  nature: Sprout,
  doodles: Zap,
};

export const StickerLibrary: React.FC<StickerLibraryProps> = ({
  isOpen,
  onClose,
  onPlaceSticker,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | StickerCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewSticker, setPreviewSticker] = useState<StickerMetadata | null>(null);

  const filteredStickers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STICKER_METADATA.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  if (!isOpen) return null;

  const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <>
      {/* Backdrop on mobile for easy dismissal */}
      <div
        className="md:hidden fixed inset-0 z-30 bg-black/30"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        aria-label="Sticker library"
        className="fixed z-40 inset-x-0 bottom-0 md:inset-x-auto md:bottom-auto md:left-20 md:top-1/2 md:-translate-y-1/2 w-full md:w-[340px] rounded-t-3xl md:rounded-2xl bg-white dark:bg-[#1D2621] border border-huddle-mint/90 dark:border-emerald-900/60 shadow-soft flex flex-col max-h-[72dvh] md:max-h-[76vh] overflow-hidden"
      >
        {/* Mobile grab handle */}
        <div className="md:hidden pt-2.5 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-huddle-sage/50" />
        </div>

        {/* Header */}
        <div className="px-4 pt-2.5 md:pt-3.5 pb-2.5 border-b border-huddle-mint/60 dark:border-white/10 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-huddle-forest dark:text-huddle-mint">
              Stickers &amp; Doodles
            </h2>
            <p className="text-[11px] text-huddle-muted dark:text-stone-400">
              {isMobileViewport
                ? 'Tap a sticker, then tap the board'
                : 'Drag onto board or click to add'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sticker library"
            className="p-1.5 rounded-xl text-huddle-muted hover:bg-huddle-cream dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="px-4 pt-3 pb-2">
          <div className="relative">
            <Search className="w-4 h-4 text-huddle-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hearts, stars, plants..."
              aria-label="Search stickers"
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-huddle-cream/80 dark:bg-white/10 border border-huddle-mint/70 dark:border-white/10 text-sm md:text-xs font-semibold text-huddle-dark dark:text-stone-100 placeholder:text-huddle-muted outline-none focus:border-huddle-forest"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-huddle-muted hover:text-huddle-dark"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'bg-huddle-forest text-white'
                : 'bg-huddle-cream/80 dark:bg-white/10 text-huddle-dark dark:text-stone-200 hover:bg-huddle-mint/50'
            }`}
          >
            All
          </button>
          {STICKER_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-huddle-forest text-white'
                    : 'bg-huddle-cream/80 dark:bg-white/10 text-huddle-dark dark:text-stone-200 hover:bg-huddle-mint/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Sticker Grid */}
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          {filteredStickers.length === 0 ? (
            <div className="py-10 text-center text-xs font-semibold text-huddle-muted dark:text-stone-400">
              No stickers matched &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-3 gap-2.5">
              {filteredStickers.map((sticker) => (
                <button
                  key={sticker.id}
                  type="button"
                  draggable
                  aria-label={`Add ${sticker.name} sticker`}
                  title={sticker.name}
                  onMouseEnter={() => setPreviewSticker(sticker)}
                  onFocus={() => setPreviewSticker(sticker)}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/x-huddle-sticker', sticker.id);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onClick={() => {
                    onPlaceSticker(sticker, isMobileViewport ? 'tap-to-place' : 'place');
                  }}
                  className="group p-2 rounded-2xl bg-huddle-cream/55 dark:bg-white/5 border border-huddle-mint/60 dark:border-white/10 hover:border-huddle-secondary hover:bg-huddle-mint/30 transition-all flex flex-col items-center justify-center gap-1 cursor-grab active:cursor-grabbing"
                >
                  <img
                    src={getStickerDataUri(sticker.id)}
                    alt={sticker.name}
                    draggable={false}
                    className="w-14 h-14 object-contain transition-transform duration-150 group-hover:scale-110 pointer-events-none"
                  />
                  <span className="text-[10px] font-bold text-huddle-dark dark:text-stone-300 truncate max-w-full">
                    {sticker.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live Preview Footer */}
        {previewSticker && (
          <div className="hidden md:flex items-center gap-3 px-4 py-2.5 bg-huddle-cream/80 dark:bg-white/5 border-t border-huddle-mint/60 dark:border-white/10">
            <img
              src={getStickerDataUri(previewSticker.id)}
              alt=""
              className="w-9 h-9 object-contain shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-huddle-dark dark:text-stone-100 truncate">
                {previewSticker.name}
              </div>
              <div className="text-[10px] text-huddle-muted dark:text-stone-400">
                Drag anywhere onto the canvas or click to drop
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
