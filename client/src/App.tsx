import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { CreateRoomPage } from './pages/CreateRoomPage';
import { JoinRoomPage } from './pages/JoinRoomPage';
import { RoomPage } from './pages/RoomPage';
import { BoardWorkspace } from './components/BoardWorkspace';
import { usePreferencesStore } from './store/preferencesStore';
import { useBoardStore } from './store/boardStore';

const LocalBoardPlayground: React.FC = () => {
  const initRoomState = useBoardStore((s) => s.initRoomState);
  const objects = useBoardStore((s) => s.objects);
  const hydratedRef = React.useRef(false);

  useEffect(() => {
    let savedObjects = [];
    try {
      const raw = localStorage.getItem('huddle-local-board');
      if (raw) savedObjects = JSON.parse(raw);
    } catch {
      savedObjects = [];
    }

    initRoomState({
      roomId: 'local-playground',
      roomName: 'Local Sketchpad',
      roomTheme: 'scrapbook',
      participants: [],
      objects: savedObjects,
      latestSequence: 0,
      currentParticipantId: 'local_user',
      currentParticipantName: 'You',
    });
    hydratedRef.current = true;
  }, [initRoomState]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      localStorage.setItem('huddle-local-board', JSON.stringify(objects));
    } catch {
      // Ignore storage quota issues
    }
  }, [objects]);

  return <BoardWorkspace />;
};

export const App: React.FC = () => {
  const { uiTheme, textScale, reducedMotion } = usePreferencesStore();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', uiTheme === 'dark');
    root.classList.toggle('text-scale-large', textScale === 'large');
    root.classList.toggle('reduced-motion', reducedMotion);
  }, [uiTheme, textScale, reducedMotion]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/create" element={<CreateRoomPage />} />
        <Route path="/join" element={<JoinRoomPage />} />
        <Route path="/room/:roomId" element={<RoomPage />} />
        <Route path="/board" element={<LocalBoardPlayground />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
