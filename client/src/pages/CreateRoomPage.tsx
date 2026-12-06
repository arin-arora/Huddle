import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Sparkles, Check } from 'lucide-react';
import { ROOM_THEME_CONFIGS, type RoomThemeId } from '@huddle/shared';
import { HuddleLogo } from '../components/HuddleLogo';
import { createRoom, getSavedDisplayName, saveRoomSession, ApiError } from '../lib/api';

export const CreateRoomPage: React.FC = () => {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(getSavedDisplayName());
  const [roomName, setRoomName] = useState('');
  const [theme, setTheme] = useState<RoomThemeId>('scrapbook');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!displayName.trim() || !roomName.trim()) {
      setError('Please enter both your name and a name for your Huddle.');
      return;
    }

    setLoading(true);
    try {
      const res = await createRoom({
        displayName: displayName.trim(),
        roomName: roomName.trim(),
        theme,
      });

      saveRoomSession({
        roomId: res.room.id,
        sessionToken: res.sessionToken,
        guestSessionId: res.guestSessionId,
        participant: res.participant,
        inviteCode: res.inviteCode,
        inviteUrl: res.inviteUrl,
      });

      navigate(`/room/${res.room.id}`, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Could not connect to Huddle server. Please check that the server is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-huddle-cream text-huddle-dark flex flex-col">
      <header className="max-w-5xl w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" aria-label="Back to Huddle">
          <HuddleLogo size="md" />
        </Link>
        <Link
          to="/join"
          className="text-sm font-bold text-huddle-forest hover:underline"
        >
          Have an invite code? Join a room
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-xl rounded-3xl bg-white border border-huddle-mint/80 shadow-soft p-6 sm:p-9">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-huddle-muted hover:text-huddle-forest mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to home
          </Link>

          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-huddle-mint/70 text-huddle-forest flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-huddle-dark">Create a Huddle</h1>
              <p className="text-sm text-huddle-muted">
                No account needed. Invite up to 5 friends (6 total).
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="create-display-name"
                className="block text-sm font-bold text-huddle-dark mb-1.5"
              >
                Your display name
              </label>
              <input
                id="create-display-name"
                type="text"
                maxLength={32}
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Maya"
                className="w-full px-4 py-3 rounded-xl bg-huddle-cream/60 border border-huddle-mint focus:border-huddle-forest focus:ring-2 focus:ring-huddle-mint outline-none text-base font-semibold"
              />
            </div>

            <div>
              <label
                htmlFor="create-room-name"
                className="block text-sm font-bold text-huddle-dark mb-1.5"
              >
                Room name
              </label>
              <input
                id="create-room-name"
                type="text"
                maxLength={60}
                required
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="e.g. Weekend Trip Moodboard, Calc Study Group"
                className="w-full px-4 py-3 rounded-xl bg-huddle-cream/60 border border-huddle-mint focus:border-huddle-forest focus:ring-2 focus:ring-huddle-mint outline-none text-base font-semibold"
              />
            </div>

            <div>
              <span className="block text-sm font-bold text-huddle-dark mb-2">
                Choose a room theme
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(Object.keys(ROOM_THEME_CONFIGS) as RoomThemeId[]).map((id) => {
                  const cfg = ROOM_THEME_CONFIGS[id];
                  const selected = theme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTheme(id)}
                      className={`text-left p-3.5 rounded-2xl border transition-all flex items-start justify-between gap-2 ${
                        selected
                          ? 'border-huddle-forest bg-huddle-mint/30 ring-2 ring-huddle-forest/20'
                          : 'border-huddle-mint/70 bg-huddle-cream/40 hover:bg-huddle-cream'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-1.5 text-sm font-extrabold text-huddle-dark">
                          {cfg.name}
                          {selected && <Check className="w-4 h-4 text-huddle-forest" />}
                        </div>
                        <p className="text-xs text-huddle-muted mt-0.5 leading-snug">
                          {cfg.tagline}
                        </p>
                      </div>
                      <div className="flex -space-x-1 shrink-0 pt-0.5">
                        {cfg.swatchColors.map((hex) => (
                          <span
                            key={hex}
                            className="w-4 h-4 rounded-full border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-huddle-forest text-white font-bold text-base hover:bg-huddle-secondary transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? 'Setting up your space...' : 'Create room & start drawing'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};
