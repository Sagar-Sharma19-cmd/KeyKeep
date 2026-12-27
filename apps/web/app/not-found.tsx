import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center px-5">
      <Logo />
      <h1 className="mt-8 font-display text-title font-semibold">Page not found</h1>
      <p className="mt-1.5 text-body text-muted-foreground">
        This address doesn&apos;t match any page. It may have been mistyped or moved.
      </p>
      <Link href="/dashboard" className={buttonStyles({ className: "mt-6" })}>
        Go to dashboard
      </Link>
    </main>
  );
}
