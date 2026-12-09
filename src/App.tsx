import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { AppProvider, useApp } from './store/AppContext';
import { BottomNav } from './components/BottomNav';
import { LevelUpModal } from './components/LevelUpModal';
import { WelcomePage } from './pages/WelcomePage';
import { HomePage } from './pages/HomePage';

const LearnPage = lazy(() => import('./pages/LearnPage').then((m) => ({ default: m.LearnPage })));
const PracticePage = lazy(() => import('./pages/PracticePage').then((m) => ({ default: m.PracticePage })));
const ReviewPage = lazy(() => import('./pages/ReviewPage').then((m) => ({ default: m.ReviewPage })));
const TestPage = lazy(() => import('./pages/TestPage').then((m) => ({ default: m.TestPage })));
const ProgressPage = lazy(() => import('./pages/ProgressPage').then((m) => ({ default: m.ProgressPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));

const PageFallback: React.FC = () => (
  <div className="page" style={{ alignItems: 'center', justifyContent: 'center', minHeight: '50dvh' }}>
    <span className="chip">Loading…</span>
  </div>
);

const AppShell: React.FC = () => {
  const { state } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  // Android hardware back button handling
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let listenerHandle: { remove: () => Promise<void> } | null = null;
    CapApp.addListener('backButton', ({ canGoBack }) => {
      if (location.pathname !== '/' && canGoBack) {
        navigate(-1);
      } else {
        CapApp.exitApp();
      }
    }).then((h) => {
      listenerHandle = h;
    });
    return () => {
      listenerHandle?.remove();
    };
  }, [navigate, location.pathname]);

  if (!state.nickname) {
    return (
      <div className="app-shell no-nav">
        <WelcomePage />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/test" element={<TestPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <BottomNav />
      <LevelUpModal />
    </div>
  );
};

export const App: React.FC = () => (
  <AppProvider>
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  </AppProvider>
);

export default App;
