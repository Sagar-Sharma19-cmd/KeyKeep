"use client";

import { Fragment, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LogoMark } from "@/components/brand/logo";
import { getToken, subscribeToToken, wasSessionExpired } from "@/lib/auth/session";

/**
 * Sends signed-out visitors to the login page. This is navigation only:
 * the API authenticates every request itself.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  // undefined while rendering on the server, where localStorage does not exist
  const token = useSyncExternalStore<string | null | undefined>(
    subscribeToToken,
    getToken,
    () => undefined
  );

  useEffect(() => {
    if (token === null) {
      router.replace(wasSessionExpired() ? "/login?session=expired" : "/login");
    }
  }, [token, router]);

  if (!token) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background" role="status">
        <LogoMark className="h-8 w-8 animate-pulse" />
        <span className="sr-only">Loading</span>
      </div>
    );
  }

  // The key remounts the page when another tab signs in as someone else.
  return <Fragment key={token}>{children}</Fragment>;
}
