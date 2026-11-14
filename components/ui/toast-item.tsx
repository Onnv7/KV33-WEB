'use client';

import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { ToastItemProps } from '../../lib/hooks/useContext/toast/toast-provider.type';

const toastConfig = {
  success: {
    icon: CheckCircle2,
    iconClass: 'text-emerald-500',
    progressClass: 'bg-emerald-500',
  },

  error: {
    icon: XCircle,
    iconClass: 'text-red-500',
    progressClass: 'bg-red-500',
  },

  warning: {
    icon: AlertTriangle,
    iconClass: 'text-amber-500',
    progressClass: 'bg-amber-500',
  },

  info: {
    icon: Info,
    iconClass: 'text-blue-500',
    progressClass: 'bg-blue-500',
  },
} as const;

export function ToastItem({ toast, onClose }: ToastItemProps) {
  const config = toastConfig[toast.type];
  const Icon = config.icon;

  return (
    <div className="animate-in slide-in-from-right-5 fade-in pointer-events-auto relative w-[380px] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg ring-1 ring-black/5 duration-300">
      <div className="flex items-start gap-3 p-4">
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.iconClass}`} />

        <div className="min-w-0 flex-1">
          {toast.title && (
            <p className="text-sm font-semibold text-gray-900">{toast.title}</p>
          )}

          <p
            className={`text-sm leading-5 text-gray-600 ${toast.title ? 'mt-1' : ''} `}
          >
            {toast.message}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onClose(toast.id)}
          className="-mt-1 -mr-1 rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div
        className={`absolute bottom-0 left-0 h-0.5 w-full origin-left ${config.progressClass} animate-[toast-progress_var(--toast-duration)_linear_forwards]`}
        style={
          {
            '--toast-duration': `${toast.duration ?? 3000}ms`,
          } as React.CSSProperties
        }
      />
    </div>
  );
}
