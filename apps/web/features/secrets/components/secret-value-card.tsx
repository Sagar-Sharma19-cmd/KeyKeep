"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { MaskedValue } from "@/components/brand/diamond";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { revealSecret } from "@/features/secrets/api/secrets-api";
import type { EnvironmentPath, RevealedSecret, Secret } from "@/features/secrets/types";

const VISIBLE_SECONDS = 30;

interface SecretValueCardProps {
  path: EnvironmentPath;
  secret: Secret;
  /** Why the value can't be revealed, or null if it can. */
  blockedReason: string | null;
}

/**
 * Shows the value on request. It is held only in this component's state, and is dropped after a
 * short time, when the user hides it or leaves, and when the secret changes (through its key).
 */
export function SecretValueCard({ path, secret, blockedReason }: SecretValueCardProps) {
  const [revealed, setRevealed] = useState<RevealedSecret | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const Icon = revealed ? EyeOff : Eye;

  useEffect(() => {
    if (!revealed) {
      return;
    }
    const hide = () => setRevealed(null);
    const timer = window.setTimeout(hide, VISIBLE_SECONDS * 1000);
    // The browser can keep a page in memory after the user leaves it.
    window.addEventListener("pagehide", hide);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", hide);
    };
  }, [revealed]);

  const toggle = async () => {
    if (isLoading) {
      return;
    }
    if (revealed) {
      setRevealed(null);
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      setRevealed(await revealSecret(path, secret.id));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card aria-labelledby="value-heading">
      <CardHeader id="value-heading" title="Value">
        {!blockedReason && (
          <div className="flex items-center gap-1">
            {revealed && <CopyButton value={revealed.value} label="value" />}
            {/* Not disabled while loading, because that would drop keyboard focus. */}
            <Button
              variant={revealed ? "ghost" : "secondary"}
              size="sm"
              aria-busy={isLoading || undefined}
              onClick={toggle}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {revealed ? "Hide" : isLoading ? "Revealing" : "Reveal"}
            </Button>
          </div>
        )}
      </CardHeader>
      <div className="space-y-3 p-5">
        {error && <Alert tone="error">{error}</Alert>}
        {revealed ? (
          <pre
            tabIndex={0}
            aria-label="Secret value"
            className="focus-ring max-h-80 overflow-y-auto whitespace-pre-wrap rounded-md bg-muted p-3 font-mono text-small [overflow-wrap:anywhere]"
          >
            {revealed.value}
          </pre>
        ) : (
          <div className="flex h-11 items-center rounded-md bg-muted px-3 text-primary">
            <MaskedValue count={18} />
          </div>
        )}
        <p role="status" className="text-small text-muted-foreground">
          {blockedReason ??
            (revealed
              ? `Version ${revealed.versionNumber}. Hidden again after ${VISIBLE_SECONDS} seconds.`
              : "Revealing the value is recorded with your name.")}
        </p>
      </div>
    </Card>
  );
}
