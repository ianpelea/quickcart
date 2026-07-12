'use client';

// Lightweight toast notifications rendered with Bootstrap's toast markup.
// Call `showToast(message, variant)` from anywhere under the provider.

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckIcon, CloseIcon, InfoIcon, WarningIcon } from '@/components/icons';

type ToastVariant = 'success' | 'danger' | 'info';

interface Toast {
  id: number;
  message: string;
  variant: ToastVariant;
}

const VARIANT_META: Record<ToastVariant, { title: string; icon: React.ReactNode }> = {
  success: { title: 'Success', icon: <CheckIcon size={18} /> },
  danger: { title: 'Something went wrong', icon: <WarningIcon size={18} /> },
  info: { title: 'Heads up', icon: <InfoIcon size={18} /> },
};

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, variant: ToastVariant = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="qc-toast-container" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <div key={toast.id} className={`qc-toast qc-toast--${toast.variant}`} role="alert">
            <span className="qc-toast-icon" aria-hidden="true">
              {VARIANT_META[toast.variant].icon}
            </span>
            <div className="qc-toast-body">
              <p className="qc-toast-title">{VARIANT_META[toast.variant].title}</p>
              <p className="qc-toast-msg">{toast.message}</p>
            </div>
            <button
              type="button"
              className="qc-toast-close"
              aria-label="Close"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
            >
              <CloseIcon size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
}
