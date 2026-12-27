"use client";

import { useSearchParams } from "next/navigation";
import { Alert } from "@/components/ui/alert";

export function SessionExpiredNotice() {
  if (useSearchParams().get("session") !== "expired") {
    return null;
  }

  return (
    <Alert tone="warning" title="Your session has expired">
      Sign in again to continue.
    </Alert>
  );
}
