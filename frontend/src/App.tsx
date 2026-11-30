import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuraProvider } from './aura/AuraContext';
import { AuraNavbar } from './aura/components/nav/AuraNavbar';
import { AuraFooter } from './aura/components/conversion/AuraConversion';
import { PaperGrainOverlay, CustomCursor } from './aura/components/visuals/PaperCraftPrimitives';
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
          <PaperGrainOverlay />
          <CustomCursor />
          <PageLoader />
          <ToastProvider>
            <PWAUpdatePrompt />
            <JanSetuSahayak />
            <AuthModal />
            <Routes>
              {/* Admin Panel / Open Analytics — full page */}
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="/dashboard" element={<AdminPanel />} />

              {/* Main citizen-facing routes & Aura Lab */}
              <Route
                path="*"
                element={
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
                        <Routes>
                          <Route path="/" element={<CitizenPortal />} />
                          <Route path="/profile" element={<UserProfile />} />
                        </Routes>
                      </ErrorBoundary>
                    </div>
                    <BackToTop />
                    <AuraFooter />
                  </div>
                }
              />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </AuraProvider>
    </BrowserRouter>
  );
}
