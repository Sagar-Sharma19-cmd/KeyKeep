import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthProgress } from "@/features/auth/components/auth-progress";
import { OAuthCallback } from "@/features/auth/components/oauth-callback";

export const metadata: Metadata = { title: "Google sign-in" };

export default function OAuthCallbackPage() {
  return (
    <Suspense fallback={<AuthProgress title="Completing Google sign-in" />}>
      <OAuthCallback />
    </Suspense>
  );
}
