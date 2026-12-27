import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthHeading } from "@/features/auth/components/auth-heading";
import { GoogleSignIn } from "@/features/auth/components/google-sign-in";
import { LoginForm } from "@/features/auth/components/login-form";
import { SessionExpiredNotice } from "@/features/auth/components/session-expired-notice";
import { TextLink } from "@/features/auth/components/text-link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <AuthHeading title={`Sign in to ${siteConfig.name}`}>
        New here? <TextLink href="/register">Create an account</TextLink>
      </AuthHeading>

      <Suspense>
        <SessionExpiredNotice />
      </Suspense>

      <GoogleSignIn dividerLabel="or sign in with email" />
      <LoginForm />
    </div>
  );
}
