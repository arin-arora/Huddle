import React from 'react';
import {
  Trash2,
  Copy,
  Edit3,
  RotateCw,
  X,
  Palette,
} from 'lucide-react';
import {
  ROOM_THEME_CONFIGS,
  STICKY_COLORS,
  STICKY_FONTS,
  type StickyNoteObject,
  type TextObject,
} from '@huddle/shared';
import { useBoardStore } from '../../store/boardStore';

interface PropertiesPanelProps {
  onEditSticky: (obj: StickyNoteObject) => void;
  onEditText: (obj: TextObject) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const STROKE_SWATCHES = ['#24553C', '#26372C', '#D96B52', '#3B7EA1', '#8C5E9B', '#64FFDA', '#FFFFFF'];
const FILL_SWATCHES = [
  'transparent',
  'rgba(195, 225, 205, 0.45)',
  'rgba(254, 243, 184, 0.65)',
  'rgba(252, 220, 228, 0.65)',
  'rgba(215, 236, 250, 0.65)',
  'rgba(100, 255, 218, 0.2)',
];

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  onEditSticky,
  onEditText,
  mobileOpen,
  onCloseMobile,
}) => {
  const {
    objects,
    selectedId,
    activeTool,
    roomTheme,
    strokeColor,
    strokeWidth,
    fillColor,
    stickyColor,
    stickyFont,
    stickyFontSize,
    setStrokeColor,
    setStrokeWidth,
    setFillColor,
    setStickyColor,
    setStickyFont,
    setStickyFontSize,
    updateObject,
    deleteObject,
    duplicateObject,
  } = useBoardStore();

  const selectedObj = objects.find((o) => o.id === selectedId) ?? null;
  const isDarkCanvas = ROOM_THEME_CONFIGS[roomTheme].isDarkCanvas;

  // Determine what controls to show
  const showStickyControls = selectedObj?.type === 'sticky' || (!selectedObj && activeTool === 'sticky');
  const showStrokeControls =
    selectedObj?.type === 'freehand' ||
    selectedObj?.type === 'rect' ||
    selectedObj?.type === 'circle' ||
    selectedObj?.type === 'arrow' ||
    selectedObj?.type === 'line' ||
    (!selectedObj && ['freehand', 'rect', 'circle', 'arrow', 'line'].includes(activeTool));
  const showFillControls =
    selectedObj?.type === 'rect' ||
    selectedObj?.type === 'circle' ||
    (!selectedObj && ['rect', 'circle'].includes(activeTool));

  const content = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-huddle-secondary" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-huddle-muted dark:text-stone-400">
            {selectedObj
              ? selectedObj.type === 'sticker'
                ? selectedObj.label || 'sticker'
                : `${selectedObj.type} properties`
              : `${activeTool} tool`}
          </span>
        </div>
        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-huddle-muted hover:bg-huddle-cream dark:hover:bg-white/10 md:hidden"
            aria-label="Close properties"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Selected Quick Actions */}
      {selectedObj && (
        <div className="flex flex-wrap gap-2">
          {selectedObj.type === 'sticky' && (
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onEditSticky(selectedObj);
              }}
              className="flex-1 min-w-[90px] py-2 px-3 rounded-xl bg-huddle-forest text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit text
            </button>
          )}
          {selectedObj.type === 'text' && (
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onEditText(selectedObj);
              }}
              className="flex-1 min-w-[90px] py-2 px-3 rounded-xl bg-huddle-forest text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit text
            </button>
          )}
          <button
            type="button"
            onClick={() => duplicateObject(selectedObj.id)}
            className="py-2 px-3 rounded-xl bg-huddle-cream dark:bg-white/10 text-huddle-dark dark:text-stone-200 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-huddle-mint/50"
            title="Duplicate"
          >
            <Copy className="w-3.5 h-3.5" /> Duplicate
          </button>
          <button
            type="button"
            onClick={() => deleteObject(selectedObj.id)}
            className="py-2 px-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-red-100"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      )}

      {/* Sticky Note Properties */}
      {showStickyControls && (
        <div className="space-y-3 pt-1">
          <div>
            <span className="block text-xs font-bold text-huddle-dark dark:text-stone-300 mb-1.5">
              Note color
            </span>
            <div className="flex flex-wrap gap-1.5">
              {STICKY_COLORS.map((swatch) => {
                const hex = isDarkCanvas ? swatch.neonHex : swatch.hex;
                const active =
                  (selectedObj?.type === 'sticky' ? selectedObj.backgroundColor : stickyColor).toLowerCase() ===
                  hex.toLowerCase();
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    title={swatch.label}
                    onClick={() => {
                      if (selectedObj?.type === 'sticky') {
                        updateObject(selectedObj.id, { backgroundColor: hex });
                      } else {
                        setStickyColor(hex);
                      }
                    }}
                    className={`w-7 h-7 rounded-lg border transition-transform ${active ? 'border-huddle-forest scale-110 ring-2 ring-huddle-forest/30' : 'border-black/15'
                      }`}
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-huddle-dark dark:text-stone-300 mb-1">
              Font
            </label>
            <select
              value={selectedObj?.type === 'sticky' ? selectedObj.fontFamily : stickyFont}
              onChange={(e) => {
                if (selectedObj?.type === 'sticky') {
                  updateObject(selectedObj.id, { fontFamily: e.target.value });
                } else {
                  setStickyFont(e.target.value);
                }
              }}
              className="w-full px-2.5 py-2 rounded-xl bg-huddle-cream/80 dark:bg-white/10 border border-huddle-mint dark:border-white/10 text-xs font-semibold text-huddle-dark dark:text-stone-100"
            >
              {STICKY_FONTS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold text-huddle-dark dark:text-stone-300 mb-1">
              <span>Font size</span>
              <span>{selectedObj?.type === 'sticky' ? selectedObj.fontSize : stickyFontSize}px</span>
            </div>
            <input
              type="range"
              min={14}
              max={38}
              value={selectedObj?.type === 'sticky' ? selectedObj.fontSize : stickyFontSize}
              onChange={(e) => {
                const sz = Number(e.target.value);
                if (selectedObj?.type === 'sticky') {
                  updateObject(selectedObj.id, { fontSize: sz });
                } else {
                  setStickyFontSize(sz);
                }
              }}
              className="w-full accent-huddle-forest"
            />
          </div>
        </div>
      )}

      {/* Stroke / Color Controls */}
      {showStrokeControls && (
        <div className="space-y-3 pt-1">
          <div>
            <span className="block text-xs font-bold text-huddle-dark dark:text-stone-300 mb-1.5">
              Stroke color
            </span>
            <div className="flex flex-wrap gap-1.5">
              {STROKE_SWATCHES.map((hex) => {
                const current =
                  selectedObj && 'stroke' in selectedObj ? selectedObj.stroke : strokeColor;
                const active = current.toLowerCase() === hex.toLowerCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => {
                      if (selectedObj && 'stroke' in selectedObj) {
                        updateObject(selectedObj.id, { stroke: hex });
                      } else {
                        setStrokeColor(hex);
                      }
                    }}
                    className={`w-7 h-7 rounded-full border ${active ? 'ring-2 ring-huddle-forest scale-110' : 'border-black/20'
                      }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Stroke ${hex}`}
                  />
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold text-huddle-dark dark:text-stone-300 mb-1">
              <span>Thickness</span>
              <span>
                {selectedObj && 'strokeWidth' in selectedObj ? selectedObj.strokeWidth : strokeWidth}px
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={20}
              value={selectedObj && 'strokeWidth' in selectedObj ? selectedObj.strokeWidth : strokeWidth}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (selectedObj && 'strokeWidth' in selectedObj) {
                  updateObject(selectedObj.id, { strokeWidth: val });
                } else {
                  setStrokeWidth(val);
                }
              }}
              className="w-full accent-huddle-forest"
            />
          </div>
        </div>
      )}

      {/* Fill Controls */}
      {showFillControls && (
        <div>
          <span className="block text-xs font-bold text-huddle-dark dark:text-stone-300 mb-1.5">
            Shape fill
          </span>
          <div className="flex flex-wrap gap-1.5">
            {FILL_SWATCHES.map((hex) => {
              const current = selectedObj && 'fill' in selectedObj ? selectedObj.fill : fillColor;
              const active = current === hex;
              return (
                <button
                  key={hex}
                  type="button"
                  onClick={() => {
                    if (selectedObj && 'fill' in selectedObj) {
                      updateObject(selectedObj.id, { fill: hex });
                    } else {
                      setFillColor(hex);
                    }
                  }}
                  className={`w-7 h-7 rounded-lg border flex items-center justify-center text-[10px] font-bold ${active ? 'ring-2 ring-huddle-forest scale-110' : 'border-black/20'
                    }`}
                  style={{ backgroundColor: hex === 'transparent' ? '#FFFFFF' : hex }}
                  title={hex === 'transparent' ? 'No fill' : hex}
                >
                  {hex === 'transparent' ? '∅' : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Rotation slider when selected */}
      {selectedObj && (
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-huddle-dark dark:text-stone-300 mb-1">
            <span className="inline-flex items-center gap-1">
              <RotateCw className="w-3 h-3" /> Rotation
            </span>
            <span>{Math.round(selectedObj.rotation)}°</span>
          </div>
          <input
            type="range"
            min={-180}
            max={180}
            value={Math.round(selectedObj.rotation)}
            onChange={(e) => updateObject(selectedObj.id, { rotation: Number(e.target.value) })}
            className="w-full accent-huddle-forest"
          />
        </div>
      )}

      {!selectedObj && !showStickyControls && !showStrokeControls && (
        <p className="text-xs text-huddle-muted dark:text-stone-400">
          Tap any item on the board to resize, rotate, color, duplicate, or edit it.
        </p>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Contextual Right Panel */}
      {(selectedObj || activeTool !== 'select') && (
        <aside className="hidden md:block fixed right-4 top-20 z-20 w-64 rounded-2xl bg-white/95 dark:bg-[#1D2621]/95 border border-huddle-mint/80 dark:border-emerald-900/60 shadow-card p-4 max-h-[calc(100vh-110px)] overflow-y-auto">
          {content}
        </aside>
      )}

      {/* Mobile Bottom Sheet */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/35 flex items-end"
          onClick={onCloseMobile}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-[#1D2621] border-t border-huddle-mint dark:border-emerald-900/60 p-5 pb-8 max-h-[75dvh] overflow-y-auto shadow-soft"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-huddle-sage/50 mx-auto mb-3" />
            {content}
          </div>
        </div>
      )}
    </>
  );
};
