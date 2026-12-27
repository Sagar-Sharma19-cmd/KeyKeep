import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthProgress } from "@/features/auth/components/auth-progress";
import { VerifyEmail } from "@/features/auth/components/verify-email";

export const metadata: Metadata = { title: "Verify your email" };

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<AuthProgress title="Loading" />}>
      <VerifyEmail />
    </Suspense>
  );
}
