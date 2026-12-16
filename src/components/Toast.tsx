import {AlertCircle, CheckCircle2, Info, X} from 'lucide-react';
import {ToastMessage} from '../types/storage';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({toasts, onDismiss}: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm px-4 sm:px-0 pointer-events-none"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
              ? AlertCircle
              : Info;
        const borderClass =
          toast.type === 'success'
            ? 'border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900'
            : toast.type === 'error'
              ? 'border-red-200 dark:border-red-900 bg-white dark:bg-slate-900'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900';
        const iconColorClass =
          toast.type === 'success'
            ? 'text-blue-900 dark:text-blue-400'
            : toast.type === 'error'
              ? 'text-red-600 dark:text-red-400'
              : 'text-slate-600 dark:text-slate-400';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border ${borderClass} p-3.5 shadow-sm transition-all duration-200`}
          >
            <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColorClass}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
              aria-label="Tutup notifikasi"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
