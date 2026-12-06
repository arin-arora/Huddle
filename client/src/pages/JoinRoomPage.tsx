import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Users, Sparkles } from 'lucide-react';
import { ROOM_THEME_CONFIGS, type RoomThemeId } from '@huddle/shared';
import { HuddleLogo } from '../components/HuddleLogo';
import {
  ApiError,
  getSavedDisplayName,
  getSavedGuestId,
  joinRoom,
  previewRoom,
  saveRoomSession,
  type PreviewRoomResponse,
} from '../lib/api';

export const JoinRoomPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [inviteCode, setInviteCode] = useState(searchParams.get('code') || '');
  const [displayName, setDisplayName] = useState(getSavedDisplayName());
  const [preview, setPreview] = useState<PreviewRoomResponse['room'] | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  // Automatically preview room when a valid-looking code is entered or passed in URL
  useEffect(() => {
    const trimmed = inviteCode.trim();
    if (trimmed.length < 6) {
      setPreview(null);
      setPreviewError(null);
      return;
    }

    const timer = setTimeout(async () => {
      setPreviewLoading(true);
      setPreviewError(null);
      try {
        const res = await previewRoom(trimmed);
        setPreview(res.room);
      } catch (err) {
        setPreview(null);
        if (err instanceof ApiError) {
          setPreviewError(err.message);
        }
      } finally {
        setPreviewLoading(false);
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [inviteCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError(null);

    if (!inviteCode.trim() || !displayName.trim()) {
      setJoinError('Please enter the invitation code and your display name.');
      return;
    }

    setJoining(true);
    try {
      const res = await joinRoom({
        inviteCode: inviteCode.trim(),
        displayName: displayName.trim(),
        guestSessionId: getSavedGuestId(),
      });

      saveRoomSession({
        roomId: res.room.id,
        sessionToken: res.sessionToken,
        guestSessionId: res.guestSessionId,
        participant: res.participant,
        inviteCode: inviteCode.trim(),
        inviteUrl: `${window.location.origin}/join?code=${encodeURIComponent(inviteCode.trim())}`,
      });

      navigate(`/room/${res.room.id}`, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setJoinError(err.message);
      } else {
        setJoinError('Unable to reach Huddle server. Please try again.');
      }
    } finally {
      setJoining(false);
    }
  };

  const themeCfg = preview
    ? ROOM_THEME_CONFIGS[preview.theme as RoomThemeId] ?? ROOM_THEME_CONFIGS.scrapbook
    : null;

  return (
    <div className="min-h-screen bg-huddle-cream text-huddle-dark flex flex-col">
      <header className="max-w-5xl w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" aria-label="Back to Huddle">
          <HuddleLogo size="md" />
        </Link>
        <Link to="/create" className="text-sm font-bold text-huddle-forest hover:underline">
          Create a new room
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-lg rounded-3xl bg-white border border-huddle-mint/80 shadow-soft p-6 sm:p-9">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-huddle-muted hover:text-huddle-forest mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to home
          </Link>

          <h1 className="text-2xl font-extrabold text-huddle-dark">Join a Huddle</h1>
          <p className="text-sm text-huddle-muted mt-1">
            Paste your invitation code or link token to hop right in as a guest.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="join-invite-code"
                className="block text-sm font-bold text-huddle-dark mb-1.5"
              >
                Invitation code
              </label>
              <input
                id="join-invite-code"
                type="text"
                required
                value={inviteCode}
                onChange={(e) => {
                  const val = e.target.value;
                  // If user pasted a full invite URL, extract ?code=... automatically
                  try {
                    if (val.includes('code=')) {
                      const url = new URL(val);
                      const extracted = url.searchParams.get('code');
                      if (extracted) {
                        setInviteCode(extracted);
                        return;
                      }
                    }
                  } catch {
                    // Not a full URL, keep raw value
                  }
                  setInviteCode(val);
                }}
                placeholder="hud_..."
                className="w-full px-4 py-3 rounded-xl bg-huddle-cream/60 border border-huddle-mint focus:border-huddle-forest focus:ring-2 focus:ring-huddle-mint outline-none text-base font-mono font-semibold"
              />
            </div>

            {/* Live Room Preview Card */}
            {previewLoading && (
              <div className="p-4 rounded-2xl bg-huddle-cream/60 border border-huddle-mint/70 text-xs font-semibold text-huddle-muted">
                Checking invitation...
              </div>
            )}

            {preview && themeCfg && (
              <div className="p-4 rounded-2xl bg-huddle-cream/70 border border-huddle-mint flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-huddle-secondary">
                    <Sparkles className="w-3.5 h-3.5" /> {themeCfg.name} theme
                  </div>
                  <div className="text-base font-extrabold text-huddle-dark mt-0.5">
                    {preview.name}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                      preview.isFull
                        ? 'bg-red-100 text-red-700'
                        : 'bg-huddle-mint text-huddle-forest'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    {preview.participantCount}/{preview.maxParticipants}
                  </span>
                </div>
              </div>
            )}

            {previewError && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                {previewError}
              </div>
            )}

            <div>
              <label
                htmlFor="join-display-name"
                className="block text-sm font-bold text-huddle-dark mb-1.5"
              >
                Your display name
              </label>
              <input
                id="join-display-name"
                type="text"
                maxLength={32}
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Leo"
                className="w-full px-4 py-3 rounded-xl bg-huddle-cream/60 border border-huddle-mint focus:border-huddle-forest focus:ring-2 focus:ring-huddle-mint outline-none text-base font-semibold"
              />
            </div>

            {joinError && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold"
              >
                {joinError}
              </div>
            )}

            <button
              type="submit"
              disabled={joining || Boolean(preview?.isFull)}
              className="w-full py-3.5 rounded-2xl bg-huddle-forest text-white font-bold text-base hover:bg-huddle-secondary transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {preview?.isFull
                ? 'Room is full (6/6)'
                : joining
                ? 'Joining Huddle...'
                : 'Join this room'}
              {!preview?.isFull && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};
