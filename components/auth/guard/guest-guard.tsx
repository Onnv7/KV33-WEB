"use client";
import React, { useEffect } from "react";
import { useAuth } from "../../../lib/hooks/useContext/auth/use-auth";

import { RouteConstant } from "../../../lib/constant/route.constant";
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
