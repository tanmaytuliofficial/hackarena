import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';

const LandingPage = lazy(() =>
  import('@/pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const AuthPage = lazy(() =>
  import('@/pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const AuthCallbackPage = lazy(() =>
  import('@/pages/AuthCallbackPage').then((m) => ({ default: m.AuthCallbackPage }))
);
const RadarPage = lazy(() =>
  import('@/pages/RadarPage').then((m) => ({ default: m.RadarPage }))
);
const AdRequestPage = lazy(() =>
  import('@/pages/AdRequestPage').then((m) => ({ default: m.AdRequestPage }))
);
const SubmitEventPage = lazy(() =>
  import('@/pages/SubmitEventPage').then((m) => ({ default: m.SubmitEventPage }))
);
const EventDetailPage = lazy(() =>
  import('@/pages/EventDetailPage').then((m) => ({ default: m.EventDetailPage }))
);

function RouteFallback() {
  return (
    <div className="min-h-screen bg-[#000000] text-neutral-400 flex items-center justify-center text-sm">
      Loading HackRadar...
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/login" element={<AuthPage />} />
              <Route path="/ad-request" element={<AdRequestPage />} />
              <Route path="/advertise" element={<AdRequestPage />} />
              <Route path="/submit" element={<SubmitEventPage />} />
              <Route path="/s/:slug" element={<EventDetailPage showIntroSplash />} />
              <Route path="/event/:id" element={<EventDetailPage showIntroSplash />} />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />
              {/* Guest-friendly browse: judges and visitors can explore immediately without a login wall */}
              <Route path="/dashboard" element={<RadarPage />} />
              <Route path="/dashboard/:section" element={<RadarPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
