import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { AuraProvider, useAura } from './aura/AuraContext';
import { AuraNavbar } from './aura/components/nav/AuraNavbar';
import { AuraFooter } from './aura/components/conversion/AuraConversion';
import { PaperGrainOverlay } from './aura/components/visuals/PaperCraftPrimitives';
import { BackToTop } from './aura/components/interactions/Buttons';
import { CitizenPortal } from './pages/CitizenPortal';
import { UserProfile } from './pages/UserProfile';
import { AdminPanel } from './pages/AdminPanel';
import { ToastProvider } from './components/ui/Toast';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { PageLoader } from './components/ui/PageLoader';
import { AuthProvider } from './context/AuthContext';
import { AuthModal } from './components/auth/AuthModal';
import { PWAUpdatePrompt } from './components/ui/PWAUpdatePrompt';
import { JanSetuSahayak } from './components/citizen/JanSetuSahayak';

function ScrollProgressRibbon() {
  const { reducedMotion } = useAura();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  if (reducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 2.5,
        zIndex: 12000,
        transformOrigin: '0% 50%',
        scaleX,
        background: 'linear-gradient(90deg, var(--aura-accent), var(--aura-butter))',
        pointerEvents: 'none',
      }}
    />
  );
}

function PageScene({
  children,
  sceneKey,
}: {
  children: React.ReactNode;
  sceneKey: string;
}) {
  const { reducedMotion } = useAura();

  return (
    <motion.div
      key={sceneKey}
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: reducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function AnimatedAppRoutes() {
  const location = useLocation();
  const isAdminRoute =
    location.pathname.startsWith('/admin') || location.pathname.startsWith('/dashboard');

  return (
    <AnimatePresence mode="wait">
      {isAdminRoute ? (
        <PageScene sceneKey="admin-shell">
          <Routes location={location}>
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/dashboard" element={<AdminPanel />} />
          </Routes>
        </PageScene>
      ) : (
        <PageScene sceneKey="citizen-shell">
          <div
            style={{
              minHeight: '100vh',
              background: 'var(--aura-paper)',
              color: 'var(--aura-ink)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <AuraNavbar />
              <ErrorBoundary>
                <AnimatePresence mode="wait">
                  <PageScene sceneKey={location.pathname}>
                    <Routes location={location}>
                      <Route path="/" element={<CitizenPortal />} />
                      <Route path="/profile" element={<UserProfile />} />
                      <Route path="*" element={<CitizenPortal />} />
                    </Routes>
                  </PageScene>
                </AnimatePresence>
              </ErrorBoundary>
            </div>
            <BackToTop />
            <AuraFooter />
          </div>
        </PageScene>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuraProvider
        config={{
          productName: 'JanSetu',
          tagline: 'Civic voices, stitched into action',
          accentHex: '#C9482C',
        }}
      >
        <AuthProvider>
          <ScrollProgressRibbon />
          <PaperGrainOverlay />
          <PageLoader />
          <ToastProvider>
            <PWAUpdatePrompt />
            <JanSetuSahayak />
            <AuthModal />
            <AnimatedAppRoutes />
          </ToastProvider>
        </AuthProvider>
      </AuraProvider>
    </BrowserRouter>
  );
}
