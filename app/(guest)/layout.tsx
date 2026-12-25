import React from "react";
import GuestGuard from "@/features/auth/components/guest-guard";

export default function GuestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <GuestGuard>{children}</GuestGuard>;
}
