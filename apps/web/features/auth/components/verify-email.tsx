"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { buttonStyles } from "@/components/ui/button";
import { AuthHeading } from "@/features/auth/components/auth-heading";
import { AuthProgress } from "@/features/auth/components/auth-progress";
import { ResendVerificationForm } from "@/features/auth/components/resend-verification-form";
import { TextLink } from "@/features/auth/components/text-link";
import { apiClient } from "@/lib/api/api-client";

type Verification = { status: "loading" } | { status: "success" | "error"; message: string };

export function VerifyEmail() {
  const token = useSearchParams().get("token");

  // Without a token, someone came here to ask for a new link. That is not an error.
  return token ? <VerifyToken key={token} token={token} /> : <RequestLink />;
}

function VerifyToken({ token }: { token: string }) {
  const [verification, setVerification] = useState<Verification>({ status: "loading" });

  useEffect(() => {
    let isMounted = true;

    apiClient<{ message: string }>(`/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then((response) => {
        if (isMounted) {
          setVerification({
            status: "success",
            message: response.message || "Email address verified successfully.",
          });
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          setVerification({
            status: "error",
            message: err instanceof Error ? err.message : "This link could not be verified.",
          });
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  if (verification.status === "loading") {
    return <AuthProgress title="Verifying your email" />;
  }

  if (verification.status === "error") {
    return <RequestLink error={verification.message} />;
  }

  return (
    <div className="space-y-6">
      <AuthHeading title="Email verified" />
      <Alert tone="success">{verification.message}</Alert>
      <Link href="/login" className={buttonStyles({ size: "lg", className: "w-full" })}>
        Sign in
      </Link>
    </div>
  );
}

function RequestLink({ error }: { error?: string }) {
  return (
    <div className="space-y-6">
      <AuthHeading title={error ? "This link didn't work" : "Verify your email"}>
        Enter the email you registered with and we&apos;ll send a new verification link.
      </AuthHeading>
      {error && <Alert tone="error">{error}</Alert>}
      <ResendVerificationForm />
      <p className="text-small">
        <TextLink href="/login">Back to sign in</TextLink>
      </p>
    </div>
  );
}
