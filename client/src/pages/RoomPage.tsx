import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BoardWorkspace } from '../components/BoardWorkspace';
import {
  fetchRoomSnapshot,
  flushStoredPendingOperations,
  leaveRoom,
  loadRoomSession,
  saveBoardCheckpoint,
  uploadBoardImage,
  ApiError,
} from '../lib/api';
import { HuddleSocketClient } from '../lib/socket';
import { useBoardStore } from '../store/boardStore';
import { HuddleLogo } from '../components/HuddleLogo';

export const RoomPage: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const socketRef = useRef<HuddleSocketClient | null>(null);

  const [status, setStatus] = useState<'loading' | 'ready' | 'unauthorized' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const {
    initRoomState,
    setOnEmitOperation,
    setLastSavedAt,
  } = useBoardStore();

  useEffect(() => {
    if (!roomId) {
      setStatus('error');
      setErrorMessage('Invalid room URL.');
      return;
    }

    const session = loadRoomSession(roomId);
    if (!session) {
      setStatus('unauthorized');
      setErrorMessage('You need an invitation code or link to enter this Huddle.');
      return;
    }

    let cancelled = false;

    const bootRoom = async () => {
      try {
        await flushStoredPendingOperations(roomId, session.sessionToken);
        const snapshot = await fetchRoomSnapshot(roomId, session.sessionToken);
        if (cancelled) return;

        initRoomState({
          roomId: snapshot.room.id,
          roomName: snapshot.room.name,
          roomTheme: snapshot.room.theme,
          participants: snapshot.participants,
          objects: snapshot.objects,
          latestSequence: snapshot.latestSequence,
          currentParticipantId: session.participant.id,
          currentParticipantName: session.participant.displayName,
          inviteCode: session.inviteCode ?? null,
          inviteUrl:
            session.inviteUrl ??
            (session.inviteCode
              ? `${window.location.origin}/join?code=${encodeURIComponent(session.inviteCode)}`
              : null),
        });

        const client = new HuddleSocketClient(roomId, session.participant.id);
        socketRef.current = client;
        setOnEmitOperation((type, payload) => client.emitOperation(type, payload));
        client.connect(session.sessionToken);

        setStatus('ready');
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          setStatus('unauthorized');
          setErrorMessage(err.message);
        } else {
          setStatus('error');
          setErrorMessage('Could not load this Huddle. Please try refreshing.');
        }
      }
    };

    const handleBeforeUnload = () => {
      useBoardStore.getState().commitEditing();
      void socketRef.current?.flushPending(true);
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handleBeforeUnload);

    bootRoom();

    return () => {
      cancelled = true;
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handleBeforeUnload);
      void socketRef.current?.flushPending(true);
      setOnEmitOperation(null);
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [roomId, initRoomState, setOnEmitOperation]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-huddle-cream flex flex-col items-center justify-center p-6 text-center">
        <HuddleLogo size="lg" showTagline />
        <p className="mt-6 text-sm font-bold text-huddle-muted animate-pulse">
          Opening your Huddle space...
        </p>
      </div>
    );
  }

  if (status === 'unauthorized' || status === 'error') {
    return (
      <div className="min-h-screen bg-huddle-cream flex flex-col items-center justify-center p-6 text-center">
        <HuddleLogo size="lg" />
        <div className="mt-6 max-w-md rounded-3xl bg-white border border-huddle-mint p-7 shadow-soft">
          <h1 className="text-xl font-extrabold text-huddle-dark">
            {status === 'unauthorized' ? 'Invitation required' : 'Something went wrong'}
          </h1>
          <p className="mt-2 text-sm text-huddle-muted leading-relaxed">{errorMessage}</p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/join"
              className="px-5 py-2.5 rounded-xl bg-huddle-forest text-white text-sm font-bold hover:bg-huddle-secondary"
            >
              Join with invite code
            </Link>
            <Link
              to="/create"
              className="px-5 py-2.5 rounded-xl bg-huddle-cream text-huddle-forest text-sm font-bold hover:bg-huddle-mint/40"
            >
              Create a new room
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const session = roomId ? loadRoomSession(roomId) : null;

  return (
    <BoardWorkspace
      onCursorMove={(x, y) => {
        socketRef.current?.emitCursor(x, y, useBoardStore.getState().activeTool);
      }}
      onSendReaction={(emoji, x, y) => {
        socketRef.current?.emitReaction(emoji, x, y);
      }}
      onManualSave={async () => {
        if (!roomId || !session) return;
        useBoardStore.getState().commitEditing();
        await socketRef.current?.flushPending(false);
        const res = await saveBoardCheckpoint(roomId, session.sessionToken);
        setLastSavedAt(res.savedAt);
      }}
      onUploadImage={async (file) => {
        if (!session) return null;
        return uploadBoardImage(file, session.sessionToken);
      }}
      onLeaveRoom={async () => {
        if (roomId && session) {
          try {
            await leaveRoom(roomId, session.sessionToken);
          } catch {
            // Best-effort leave before redirecting
          }
        }
        socketRef.current?.disconnect();
        navigate('/', { replace: true });
      }}
    />
  );
};
