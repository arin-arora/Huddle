import React, { useState } from 'react';
import { ROOM_THEME_CONFIGS, type RoomThemeId } from '@huddle/shared';
import { MousePointer2, Pencil, StickyNote, Image as ImageIcon, Users } from 'lucide-react';

export const LandingBoardPreview: React.FC = () => {
  const [previewTheme, setPreviewTheme] = useState<RoomThemeId>('scrapbook');
  const theme = ROOM_THEME_CONFIGS[previewTheme];

  const patternStyle: React.CSSProperties =
    theme.patternType === 'grid'
      ? {
          backgroundImage: `linear-gradient(to right, ${theme.patternColor} 1px, transparent 1px), linear-gradient(to bottom, ${theme.patternColor} 1px, transparent 1px)`,
          backgroundSize: '28px 28px',
        }
      : {
          backgroundImage: `radial-gradient(${theme.patternColor} 1.4px, transparent 1.4px)`,
          backgroundSize: '22px 22px',
        };

  return (
    <div className="rounded-2xl border border-huddle-sage/40 bg-white shadow-soft overflow-hidden">
      {/* Mini Room Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-huddle-mint/70 bg-white">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-huddle-secondary" />
          <span className="text-sm font-bold text-huddle-dark">Sunday Brunch & Trip Ideas</span>
          <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-huddle-mint/60 text-huddle-forest">
            <Users className="w-3 h-3" /> 4/6 here
          </span>
        </div>

        {/* Interactive Theme Switcher */}
        <div className="flex items-center gap-1.5" aria-label="Preview board theme">
          {(Object.keys(ROOM_THEME_CONFIGS) as RoomThemeId[]).map((id) => {
            const cfg = ROOM_THEME_CONFIGS[id];
            const active = previewTheme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setPreviewTheme(id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-huddle-forest text-white'
                    : 'bg-huddle-cream text-huddle-muted hover:text-huddle-dark'
                }`}
              >
                {cfg.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Canvas Preview */}
      <div
        className="relative h-[340px] sm:h-[390px] w-full transition-colors duration-300 overflow-hidden select-none"
        style={{ backgroundColor: theme.canvasBg, ...patternStyle }}
      >
        {/* Left mini toolbar */}
        <div className="hidden sm:flex flex-col gap-1.5 absolute left-3 top-1/2 -translate-y-1/2 bg-white/95 border border-huddle-mint rounded-xl p-1.5 shadow-card">
          {[MousePointer2, Pencil, StickyNote, ImageIcon].map((Icon, i) => (
            <div
              key={i}
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                i === 2 ? 'bg-huddle-forest text-white' : 'text-huddle-dark/75'
              }`}
            >
              <Icon className="w-4 h-4" />
            </div>
          ))}
        </div>

        {/* Sticky Note 1 - Pastel Yellow */}
        <div
          className="absolute top-7 left-6 sm:left-20 w-44 sm:w-48 p-4 rounded-sm shadow-sticky -rotate-2 transition-transform hover:rotate-0"
          style={{
            backgroundColor: theme.isDarkCanvas ? '#FFF176' : '#FEF3B8',
            color: '#26372C',
          }}
        >
          <p className="font-handwritten text-xl leading-snug font-bold">
            Saturday plan:
            <br />• Farmer&apos;s market at 10
            <br />• Pick up matcha &amp; film
          </p>
          <span className="block mt-2 text-[11px] font-sans font-semibold opacity-60">
            Maya
          </span>
        </div>

        {/* Sticky Note 2 - Soft Pink */}
        <div
          className="absolute top-12 right-5 sm:right-24 w-40 sm:w-44 p-4 rounded-sm shadow-sticky rotate-3 transition-transform hover:rotate-0"
          style={{
            backgroundColor: theme.isDarkCanvas ? '#FF80AB' : '#FCDCE4',
            color: '#26372C',
          }}
        >
          <p className="font-handwritten text-xl leading-snug font-bold">
            Don&apos;t forget polaroid paper!
          </p>
          <span className="block mt-3 text-[11px] font-sans font-semibold opacity-60">
            Leo
          </span>
        </div>

        {/* Sticky Note 3 - Sage Green */}
        <div
          className="hidden sm:block absolute bottom-8 left-24 w-44 p-4 rounded-sm shadow-sticky rotate-2"
          style={{
            backgroundColor: theme.isDarkCanvas ? '#69F0AE' : '#D2E8D8',
            color: '#26372C',
          }}
        >
          <p className="text-sm font-bold leading-relaxed">
            Study sprint @ 4pm — Chapter 5 diagrams goes here
          </p>
        </div>

        {/* Doodle SVG path & arrow */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 600 380"
          fill="none"
        >
          <path
            d="M 275 180 C 310 155, 345 190, 380 160 C 400 142, 420 152, 430 168"
            stroke={theme.isDarkCanvas ? '#64FFDA' : '#347A58'}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect
            x="245"
            y="225"
            width="145"
            height="84"
            rx="14"
            fill={theme.isDarkCanvas ? 'rgba(100,255,218,0.12)' : 'rgba(195,225,205,0.45)'}
            stroke={theme.isDarkCanvas ? '#64FFDA' : '#24553C'}
            strokeWidth="2.5"
          />
          <text
            x="266"
            y="273"
            fill={theme.isDarkCanvas ? '#F4FBF7' : '#26372C'}
            fontSize="15"
            fontWeight="700"
            fontFamily="Nunito Sans, sans-serif"
          >
            Moodboard Zone
          </text>
        </svg>

        {/* Live Cursor Badges */}
        <div className="absolute top-[52%] left-[52%] flex items-center gap-1 animate-float-slow">
          <MousePointer2 className="w-4 h-4 text-[#D96B52] fill-[#D96B52]" />
          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#D96B52] text-white">
            Maya
          </span>
        </div>

        <div className="absolute bottom-14 right-14 flex items-center gap-1">
          <MousePointer2 className="w-4 h-4 text-[#3B7EA1] fill-[#3B7EA1]" />
          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#3B7EA1] text-white">
            Sam
          </span>
        </div>
      </div>
    </div>
  );
};
