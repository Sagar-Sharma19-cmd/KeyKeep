"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { buttonStyles } from "@/components/ui/button";
import { AuthHeading } from "@/features/auth/components/auth-heading";
import { AuthProgress } from "@/features/auth/components/auth-progress";
import { startSession } from "@/lib/auth/session";

function getErrorMessage(error: string | null) {
  switch (error) {
    case "account_exists":
      return "An account with this email address already exists. Sign in with your password first, before connecting Google.";
    case "oauth_denied":
      return "Google sign-in was canceled or denied.";
    default:
      return "Google sign-in failed. Please try again.";
  }
}

export function OAuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const error = searchParams.get("error");

  useEffect(() => {
    if (token) {
      startSession(token, null);
      // replace, so the URL containing the token does not stay in the browser history
      router.replace("/dashboard");
    }
  }, [token, router]);

  if (token) {
    return <AuthProgress title="Completing Google sign-in" />;
  }

  return (
    <div className="space-y-6">
      <AuthHeading title="Google sign-in didn't finish" />
      <Alert tone="error">{getErrorMessage(error)}</Alert>
      <Link href="/login" className={buttonStyles({ size: "lg", className: "w-full" })}>
        Back to sign in
      </Link>
    </div>
  );
}
