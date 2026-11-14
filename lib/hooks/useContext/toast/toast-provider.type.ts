export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastData {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

export interface ToastItemProps {
  toast: ToastData;
  onClose: (id: string) => void;
}

export interface ToastOptions {
  title?: string;
  message: string;
  duration?: number;
}

export interface ToastContextValue {
  toast: (type: ToastType, options: ToastOptions) => void;
  success: (options: ToastOptions) => void;
  error: (options: ToastOptions) => void;
  warning: (options: ToastOptions) => void;
  info: (options: ToastOptions) => void;
  remove: (id: string) => void;
  clear: () => void;
}
