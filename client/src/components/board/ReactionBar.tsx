import React, { useState } from 'react';
import { REACTION_EMOJIS } from '@huddle/shared';
import { SmilePlus } from 'lucide-react';

interface ReactionBarProps {
  onSendReaction: (emoji: string) => void;
}

export const ReactionBar: React.FC<ReactionBarProps> = ({ onSendReaction }) => {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  return (
    <>
      {/* Desktop Quick Reaction Toolbar */}
      <div
        role="toolbar"
        aria-label="Quick emoji reactions"
        className="hidden md:flex fixed bottom-4 left-1/2 -translate-x-1/2 z-20 items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/95 dark:bg-[#1D2621]/95 border border-huddle-mint/80 dark:border-emerald-900/60 shadow-card"
      >
        <span className="text-[11px] font-extrabold text-huddle-muted dark:text-stone-400 px-2 select-none">
          React
        </span>
        {REACTION_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => onSendReaction(emoji)}
            aria-label={`React with ${emoji}`}
            className="w-9 h-9 rounded-full flex items-center justify-center text-lg hover:bg-huddle-mint/45 dark:hover:bg-white/10 active:scale-125 transition-transform"
          >
            {emoji}
          </button>
        ))}
      </div>

      {/* Mobile Compact Reaction Trigger & Expandable Pill */}
      <div className="md:hidden fixed bottom-[72px] right-3 z-20 flex flex-col items-end gap-2">
        {mobileExpanded && (
          <div
            role="toolbar"
            aria-label="Mobile emoji reactions"
            className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-white/95 dark:bg-[#1D2621]/95 border border-huddle-mint dark:border-emerald-900/60 shadow-soft"
          >
            {REACTION_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  onSendReaction(emoji);
                  setMobileExpanded(false);
                }}
                aria-label={`React with ${emoji}`}
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl active:scale-125 transition-transform"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setMobileExpanded((v) => !v)}
          aria-label="Toggle emoji reactions"
          aria-expanded={mobileExpanded}
          className={`w-11 h-11 rounded-full border shadow-card flex items-center justify-center transition-colors ${
            mobileExpanded
              ? 'bg-huddle-forest text-white border-huddle-forest'
              : 'bg-white/95 dark:bg-[#1D2621]/95 text-huddle-forest dark:text-huddle-mint border-huddle-mint dark:border-emerald-900/60'
          }`}
        >
          <SmilePlus className="w-5 h-5" />
        </button>
      </div>
    </>
  );
};
