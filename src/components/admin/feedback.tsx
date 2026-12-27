'use client';

import { useEffect, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastState = { kind: 'success' | 'error' | 'info'; message: string } | null;

/** Fixed-position toast used across admin screens; auto-dismisses after 4 seconds. */
export function Toast({ toast, onClose }: { toast: ToastState; onClose: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(onClose, 4200);
    return () => window.clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;

  const styles =
    toast.kind === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : toast.kind === 'error'
        ? 'border-red-200 bg-red-50 text-red-800'
        : 'border-steel-200 bg-white text-ink-900';
  const Icon = toast.kind === 'success' ? CheckCircle2 : toast.kind === 'error' ? AlertCircle : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-fade-up fixed bottom-5 left-1/2 z-[80] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-2.5 rounded-lg border px-4 py-3 text-sm font-medium shadow-industrial ${styles}`}
    >
      <Icon className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
      <span className="flex-1 leading-snug">{toast.message}</span>
      <button type="button" onClick={onClose} className="rounded p-0.5 opacity-60 transition hover:opacity-100" aria-label="Dismiss notification">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/** Accessible modal dialog shell with backdrop. */
export function Modal({
  open,
  title,
  onClose,
  children,
  width = 'max-w-md'
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  width?: string;
}) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Close dialog" className="absolute inset-0 cursor-default bg-ink-950/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`animate-fade-up relative w-full ${width} overflow-hidden rounded-2xl border border-steel-200 bg-white shadow-industrial`}>
        <div className="flex items-center justify-between gap-3 border-b border-steel-200 px-5 py-4">
          <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-ink-900">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-md p-1.5 text-steel-500 transition hover:bg-steel-100 hover:text-ink-900" aria-label="Close">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Small inline loading spinner. */
export function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}
