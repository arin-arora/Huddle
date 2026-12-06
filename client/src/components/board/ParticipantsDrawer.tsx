import React, { useState } from 'react';
import { X, Copy, Check, Crown, Users, LogOut } from 'lucide-react';
import { MAX_ROOM_PARTICIPANTS } from '@huddle/shared';
import { useBoardStore } from '../../store/boardStore';

interface ParticipantsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onLeaveRoom?: () => void;
}

export const ParticipantsDrawer: React.FC<ParticipantsDrawerProps> = ({
  isOpen,
  onClose,
  onLeaveRoom,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const { roomName, participants, inviteUrl, inviteCode, currentParticipantId } = useBoardStore();

  if (!isOpen) return null;

  const copyText = async (text: string, type: 'link' | 'code') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'link') {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 1800);
      } else {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 1800);
      }
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Room participants and invite"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#1D2621] border border-huddle-mint/70 dark:border-emerald-900/60 p-6 shadow-soft max-h-[85dvh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-huddle-dark dark:text-stone-100">
              {roomName}
            </h3>
            <p className="text-xs text-huddle-muted dark:text-stone-400 flex items-center gap-1 mt-0.5">
              <Users className="w-3.5 h-3.5" />
              {participants.length} of {MAX_ROOM_PARTICIPANTS} spots filled
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-huddle-muted hover:bg-huddle-cream dark:hover:bg-white/10"
            aria-label="Close participants"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Invite Sharing */}
        {(inviteUrl || inviteCode) && (
          <div className="mt-5 p-4 rounded-2xl bg-huddle-cream/80 dark:bg-white/5 border border-huddle-mint/70 dark:border-white/10 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-huddle-forest dark:text-huddle-mint">
              Invite friends (up to 6 total)
            </p>

            {inviteUrl && (
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={inviteUrl}
                  className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#141B17] border border-huddle-mint dark:border-white/10 text-xs font-semibold text-huddle-dark dark:text-stone-200 truncate"
                />
                <button
                  type="button"
                  onClick={() => copyText(inviteUrl, 'link')}
                  className="px-3 py-2 rounded-xl bg-huddle-forest text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 hover:bg-huddle-secondary"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedLink ? 'Copied' : 'Copy link'}
                </button>
              </div>
            )}

            {inviteCode && (
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-huddle-muted dark:text-stone-400 font-semibold">
                  Invite code:{' '}
                  <code className="px-2 py-0.5 rounded bg-white dark:bg-[#141B17] font-mono font-bold text-huddle-dark dark:text-stone-100">
                    {inviteCode}
                  </code>
                </span>
                <button
                  type="button"
                  onClick={() => copyText(inviteCode, 'code')}
                  className="text-huddle-forest dark:text-huddle-mint font-bold hover:underline inline-flex items-center gap-1"
                >
                  {copiedCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedCode ? 'Copied' : 'Copy code'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Participant List */}
        <div className="mt-5 space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-huddle-muted dark:text-stone-400">
            In this Huddle
          </p>

          {participants.length === 0 ? (
            <p className="text-sm text-huddle-muted py-3">
              You are working in local playground mode. Create a room to invite others!
            </p>
          ) : (
            participants.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-huddle-cream/50 dark:bg-white/5 border border-huddle-mint/40 dark:border-white/5"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold text-white"
                    style={{ backgroundColor: p.color }}
                  >
                    {p.displayName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-huddle-dark dark:text-stone-100 flex items-center gap-1.5">
                      {p.displayName}
                      {p.id === currentParticipantId && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-huddle-mint/70 text-huddle-forest">
                          You
                        </span>
                      )}
                      {p.role === 'host' && (
                        <span
                          className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300"
                          title="Room host"
                        >
                          <Crown className="w-3 h-3" /> Host
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <span
                  className={`text-xs font-bold inline-flex items-center gap-1.5 ${
                    p.isOnline ? 'text-huddle-secondary' : 'text-huddle-muted'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      p.isOnline ? 'bg-huddle-secondary' : 'bg-stone-300'
                    }`}
                  />
                  {p.isOnline ? 'Active' : 'Away'}
                </span>
              </div>
            ))
          )}
        </div>

        {onLeaveRoom && (
          <div className="mt-6 pt-4 border-t border-huddle-mint/50 dark:border-white/10">
            <button
              type="button"
              onClick={onLeaveRoom}
              className="w-full py-2.5 px-4 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-red-100 dark:hover:bg-red-950/60 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Leave this Huddle
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
