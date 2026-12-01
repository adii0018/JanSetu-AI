import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useAura } from '../../aura/AuraContext';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const TOAST_DURATION_MS = 3200;

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
  const { reducedMotion } = useAura();

  useEffect(() => {
    const t = setTimeout(() => onDismiss(toast.id), TOAST_DURATION_MS);
    return () => clearTimeout(t);
  }, [toast.id, onDismiss]);

  const getBg = () => {
    if (toast.type === 'success') return 'var(--deep-moss)';
    if (toast.type === 'info') return '#1E293B';
    return '#C0392B';
  };

  const getAccent = () => {
    if (toast.type === 'success') return '#6FBF73';
    if (toast.type === 'info') return '#F0C766';
    return '#FCA5A5';
  };

  const formattedMessage = typeof toast.message === 'string'
    ? toast.message
    : (Array.isArray(toast.message)
        ? (toast.message as any[]).map((e: any) => e.msg || JSON.stringify(e)).join(', ')
        : JSON.stringify(toast.message));

  return (
    <motion.div
      layout
      role="alert"
      aria-live="polite"
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.92, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 36, scale: 0.92, filter: 'blur(4px)' }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      style={{
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.75rem',
        padding: '0.875rem 1.125rem',
        background: getBg(),
        color: '#fff',
        borderRadius: 18,
        border: '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '0 14px 34px rgba(0, 0, 0, 0.28)',
        minWidth: 280,
        maxWidth: 360,
        fontFamily: 'var(--font-body)',
        fontSize: '0.875rem',
        lineHeight: 1.5,
      }}
    >
      {toast.type === 'success' ? (
        <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2, color: getAccent() }} aria-hidden="true" />
      ) : toast.type === 'info' ? (
        <Info size={18} style={{ flexShrink: 0, marginTop: 2, color: getAccent() }} aria-hidden="true" />
      ) : (
        <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2, color: getAccent() }} aria-hidden="true" />
      )}
      <span style={{ flex: 1 }}>{formattedMessage}</span>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        style={{
          background: 'transparent',
          border: 'none',
          color: 'rgba(255,255,255,0.8)',
          cursor: 'pointer',
          padding: '0 2px',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <X size={14} />
      </button>

      {/* Auto-dismiss progress line */}
      {!reducedMotion && (
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: TOAST_DURATION_MS / 1000, ease: 'linear' }}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 2.5,
            background: getAccent(),
            transformOrigin: 'left center',
            opacity: 0.85,
          }}
        />
      )}
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-label="Notifications"
        style={{
          position: 'fixed',
          top: '1.25rem',
          right: '1.25rem',
          zIndex: 11000,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          pointerEvents: 'none',
        }}
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((t) => (
            <div key={t.id} style={{ pointerEvents: 'all' }}>
              <ToastItem toast={t} onDismiss={dismiss} />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
