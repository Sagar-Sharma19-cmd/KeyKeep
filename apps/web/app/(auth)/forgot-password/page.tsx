import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { AuthHeading } from "@/features/auth/components/auth-heading";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-6">
      <AuthHeading title="Password reset isn't available yet">
        We&apos;re still building this. For now, you can sign in with your existing password or with a
        Google account you have already connected.
      </AuthHeading>
      <Link href="/login" className={buttonStyles({ size: "lg", className: "w-full" })}>
        Back to sign in
      </Link>
    </div>
  );
}
