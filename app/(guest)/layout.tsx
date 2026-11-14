import React from "react";
import GuestGuard from "../../components/auth/guard/guest-guard";

export default function GuestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <GuestGuard>{children}</GuestGuard>;
}
