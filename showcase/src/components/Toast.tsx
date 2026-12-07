import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types/vault';

export interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 2600);
    return () => {
      window.clearTimeout(timer);
    };
  }, [toast, onDismiss]);

  return (
    <div className="toast-region" role="status" aria-live="polite" aria-atomic="true">
      {toast ? (
        <div
          key={toast.id}
          data-testid="toast-banner"
          className={`toast-banner toast-banner--${toast.variant}`}
        >
          {toast.variant === 'success' ? (
            <CheckCircle2 size={16} className="toast-icon" />
          ) : toast.variant === 'error' ? (
            <AlertCircle size={16} className="toast-icon" />
          ) : (
            <Info size={16} className="toast-icon" />
          )}
          <span className="toast-text">{toast.text}</span>
          <button
            type="button"
            className="toast-close"
            onClick={onDismiss}
            aria-label="关闭提示"
          >
            <X size={14} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
