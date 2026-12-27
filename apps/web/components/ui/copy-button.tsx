"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Copies text. Render it with a secret value only while that value is revealed. */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  useEffect(() => {
    if (!result) {
      return;
    }
    const timer = window.setTimeout(() => setResult(null), 2000);
    return () => window.clearTimeout(timer);
  }, [result]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setResult("copied");
    } catch {
      setResult("failed"); // blocked by the browser, or the page is not served over HTTPS
    }
  };

  const Icon = result === "copied" ? Check : Copy;

  return (
    <>
      <Button variant="ghost" size="sm" aria-label={`Copy ${label}`} onClick={copy}>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {result === "copied" ? "Copied" : result === "failed" ? "Couldn't copy" : "Copy"}
      </Button>
      <span role="status" className="sr-only">
        {result === "copied" && `${label} copied`}
        {result === "failed" && `${label} could not be copied`}
      </span>
    </>
  );
}
