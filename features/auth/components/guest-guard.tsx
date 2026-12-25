"use client";
import React, { useEffect } from "react";
import { useAuth } from "@/features/auth/context/use-auth";

import { RouteConstant } from "@/shared/constants/route.constant";
import { useRouter } from "next/navigation";

export default function GuestGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(RouteConstant.dashboard.route);
    }
  }, [isAuthenticated, isLoading, router]);
  return <>{children}</>;
}
