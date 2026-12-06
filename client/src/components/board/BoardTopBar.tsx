import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Trash2,
  Save,
  Palette,
  Sliders,
  Users,
  Check,
  Share2,
} from 'lucide-react';
import { ROOM_THEME_CONFIGS, type RoomThemeId } from '@huddle/shared';
import { HuddleHeartIcon } from '../HuddleLogo';
import { useBoardStore } from '../../store/boardStore';

interface BoardTopBarProps {
  onOpenPreferences: () => void;
  onOpenParticipants: () => void;
  onRequestClear: () => void;
  onSaveBoard: () => void;
}

export const BoardTopBar: React.FC<BoardTopBarProps> = ({
  onOpenPreferences,
  onOpenParticipants,
  onRequestClear,
  onSaveBoard,
}) => {
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const {
    roomName,
    roomTheme,
    participants,
    activeReactions,
    connectionStatus,
    stageScale,
    stagePos,
    past,
    future,
    setStageTransform,
    setRoomTheme,
    undo,
    redo,
  } = useBoardStore();

  const onlineParticipants = participants.filter((p) => p.isOnline);
  const activeCount = Math.max(1, onlineParticipants.length);

  const handleZoom = (delta: number) => {
    const nextScale = Math.min(3.5, Math.max(0.25, stageScale + delta));
    setStageTransform(nextScale, stagePos);
  };

  const handleSaveClick = () => {
    onSaveBoard();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <header className="h-14 sm:h-16 px-3 sm:px-5 bg-white/95 dark:bg-[#1D2621]/95 border-b border-huddle-mint/70 dark:border-emerald-900/60 flex items-center justify-between gap-2 z-30 relative">
      {/* Left: Brand + Room Name */}
      <div className="flex items-center gap-2.5 min-w-0">
        <Link
          to="/"
          className="w-9 h-9 rounded-xl bg-huddle-forest text-huddle-cream flex items-center justify-center shrink-0 hover:bg-huddle-secondary transition-colors"
          title="Back to Huddle home"
          aria-label="Back to Huddle home"
        >
          <HuddleHeartIcon className="w-5 h-5" />
        </Link>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-extrabold text-huddle-dark dark:text-stone-100 truncate max-w-[130px] sm:max-w-[220px]">
              {roomName}
            </h1>
            <span
              className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                connectionStatus === 'connected'
                  ? 'bg-huddle-mint/70 text-huddle-forest'
                  : connectionStatus === 'offline'
                  ? 'bg-huddle-cream text-huddle-muted'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  connectionStatus === 'connected'
                    ? 'bg-huddle-secondary'
                    : connectionStatus === 'offline'
                    ? 'bg-huddle-muted'
                    : 'bg-amber-500 animate-pulse'
                }`}
              />
              {connectionStatus === 'connected'
                ? 'Live'
                : connectionStatus === 'offline'
                ? 'Local'
                : 'Syncing'}
            </span>
          </div>
        </div>
      </div>

      {/* Center: Undo/Redo, Zoom, Save, Clear */}
      <div className="flex items-center gap-1 sm:gap-1.5">
        <button
          type="button"
          onClick={undo}
          disabled={past.length === 0}
          title="Undo (Ctrl/Cmd+Z)"
          aria-label="Undo"
          className="p-2 rounded-xl text-huddle-dark dark:text-stone-200 hover:bg-huddle-cream dark:hover:bg-white/10 disabled:opacity-35"
        >
          <Undo2 className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
        </button>

        <button
          type="button"
          onClick={redo}
          disabled={future.length === 0}
          title="Redo (Ctrl/Cmd+Shift+Z)"
          aria-label="Redo"
          className="p-2 rounded-xl text-huddle-dark dark:text-stone-200 hover:bg-huddle-cream dark:hover:bg-white/10 disabled:opacity-35"
        >
          <Redo2 className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
        </button>

        <div className="hidden lg:flex items-center gap-1 ml-1 px-2 py-1 rounded-xl bg-huddle-cream/70 dark:bg-white/5 border border-huddle-mint/60 dark:border-white/10">
          <button
            type="button"
            onClick={() => handleZoom(-0.15)}
            aria-label="Zoom out"
            className="p-1 text-huddle-dark dark:text-stone-200 hover:text-huddle-forest"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setStageTransform(1, { x: 0, y: 0 })}
            className="px-1.5 text-xs font-bold text-huddle-dark dark:text-stone-200 min-w-[44px] text-center"
            title="Reset zoom & pan"
          >
            {Math.round(stageScale * 100)}%
          </button>
          <button
            type="button"
            onClick={() => handleZoom(0.15)}
            aria-label="Zoom in"
            className="p-1 text-huddle-dark dark:text-stone-200 hover:text-huddle-forest"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleSaveClick}
          title="Save board snapshot"
          aria-label="Save board"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-huddle-cream dark:bg-white/10 text-huddle-forest dark:text-huddle-mint text-xs font-bold hover:bg-huddle-mint/50 transition-colors ml-1"
        >
          {savedToast ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
          {savedToast ? 'Saved' : 'Save'}
        </button>

        <button
          type="button"
          onClick={onRequestClear}
          title="Clear board"
          aria-label="Clear board"
          className="p-2 rounded-xl text-huddle-muted hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Right: Shared Room Theme, Personal Prefs, Participants / Invite */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Shared Room Theme Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setThemeMenuOpen((v) => !v)}
            title="Room Theme (shared with everyone)"
            aria-label="Room Theme"
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-huddle-cream/80 dark:bg-white/10 text-huddle-dark dark:text-stone-200 text-xs font-bold hover:bg-huddle-mint/40 transition-colors"
          >
            <Palette className="w-4 h-4 text-huddle-secondary" />
            <span className="hidden md:inline">{ROOM_THEME_CONFIGS[roomTheme].name}</span>
          </button>

          {themeMenuOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-[#1D2621] border border-huddle-mint dark:border-emerald-900/60 shadow-soft p-2.5 z-50">
              <p className="px-2 py-1 text-[11px] font-extrabold uppercase tracking-wider text-huddle-muted dark:text-stone-400">
                Shared Room Theme
              </p>
              <div className="mt-1 space-y-1">
                {(Object.keys(ROOM_THEME_CONFIGS) as RoomThemeId[]).map((id) => {
                  const cfg = ROOM_THEME_CONFIGS[id];
                  const active = roomTheme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setRoomTheme(id);
                        setThemeMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition-colors ${
                        active
                          ? 'bg-huddle-forest text-white'
                          : 'hover:bg-huddle-cream dark:hover:bg-white/10 text-huddle-dark dark:text-stone-200'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold">{cfg.name}</div>
                        <div className={`text-[10px] ${active ? 'text-huddle-mint' : 'text-huddle-muted'}`}>
                          {cfg.tagline}
                        </div>
                      </div>
                      <div className="flex -space-x-1 shrink-0">
                        {cfg.swatchColors.map((hex) => (
                          <span
                            key={hex}
                            className="w-3.5 h-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Personal UI Preferences */}
        <button
          type="button"
          onClick={onOpenPreferences}
          title="Personal preferences (your screen only)"
          aria-label="Personal preferences"
          className="p-2 rounded-xl bg-huddle-cream/80 dark:bg-white/10 text-huddle-dark dark:text-stone-200 hover:bg-huddle-mint/40 transition-colors"
        >
          <Sliders className="w-4 h-4" />
        </button>

        {/* Participants / Invite button + Ephemeral Avatar Reactions */}
        <div className="relative">
          <button
            type="button"
            onClick={onOpenParticipants}
            className="inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-huddle-forest text-white hover:bg-huddle-secondary transition-colors"
            aria-label="Participants and invite link"
          >
            <div className="hidden sm:flex -space-x-1.5">
              {(participants.length > 0
                ? participants.slice(0, 4)
                : [{ id: 'me', displayName: 'You', color: '#347A58' }]
              ).map((p) => (
                <span
                  key={p.id}
                  className="w-6 h-6 rounded-full border-2 border-huddle-forest flex items-center justify-center text-[10px] font-extrabold text-white"
                  style={{ backgroundColor: p.color }}
                  title={p.displayName}
                >
                  {p.displayName.charAt(0).toUpperCase()}
                </span>
              ))}
            </div>
            <Users className="w-4 h-4 sm:hidden" />
            <span className="text-xs font-bold">{activeCount}/6</span>
            <Share2 className="w-3.5 h-3.5 hidden sm:inline opacity-80" />
          </button>

          {/* Animated Emoji Reactions near Avatars */}
          <div className="pointer-events-none fixed top-16 right-4 z-40 flex flex-col items-end gap-1.5">
            {activeReactions.slice(-4).map((rx) => (
              <div
                key={rx.id}
                data-testid="avatar-reaction-badge"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 dark:bg-[#1D2621]/95 border border-huddle-mint shadow-card text-xs font-bold text-huddle-dark dark:text-stone-100 animate-bounce"
              >
                <span className="text-base leading-none">{rx.emoji}</span>
                <span style={{ color: rx.color }}>{rx.displayName}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};
