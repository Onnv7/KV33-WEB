"use client";

import { useContext } from "react";
import { ToastContext } from "./toast-provider";

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return {
    toast: context.toast,
    success: context.success,
    error: context.error,
    warning: context.warning,
    info: context.info,
  };
}
