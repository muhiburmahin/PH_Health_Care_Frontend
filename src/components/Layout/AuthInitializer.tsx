"use client";

import { useEffect } from "react";
import { PageLoader } from "@/components/Layout/Loader";
import { useAuth } from "@/hooks/useAuth";

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const { initAuth, isInitialized } = useAuth();

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  if (!isInitialized) {
    return <PageLoader text="Initializing..." />;
  }

  return <>{children}</>;
}
