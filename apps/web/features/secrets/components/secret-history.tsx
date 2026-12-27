"use client";

import { useState } from "react";
import { Diamond } from "@/components/brand/diamond";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useRestoreSecretVersion, useSecretVersions } from "@/features/secrets/hooks/use-secrets";
import type { EnvironmentPath, Secret } from "@/features/secrets/types";
import { showToast } from "@/lib/toast";
import { formatDate } from "@/lib/utils/format-date";

interface SecretHistoryProps {
  path: EnvironmentPath;
  secret: Secret;
  canRestore: boolean;
}

/** All versions, newest first. Their values are not shown. */
export function SecretHistory({ path, secret, canRestore }: SecretHistoryProps) {
  const { data: versions, isPending, refetch } = useSecretVersions(path, secret.id);
  const restoreVersion = useRestoreSecretVersion(path, secret.id);
  const [selected, setSelected] = useState<{ versionNumber: number; expectedVersion: number } | null>(null);
  const close = () => {
    restoreVersion.reset();
    setSelected(null);
  };

  return (
    <Card aria-labelledby="history-heading">
      <CardHeader id="history-heading" title="Version history" />
      {versions ? (
        <ol className="divide-y divide-border">
          {versions.map(({ versionNumber, restoredFromVersion, createdBy, createdAt }) => {
            const isCurrent = versionNumber === secret.currentVersion;
            return (
              <li key={versionNumber} className="flex min-h-14 items-center gap-3 py-2 pl-5 pr-3">
                <Diamond isFilled={isCurrent} className={isCurrent ? "text-success" : "text-muted-foreground"} />
                <div className="min-w-0 flex-1">
                  <p className="text-small">
                    <span className="font-mono font-medium">v{versionNumber}</span>
                    {isCurrent && <span className="ml-2 text-success">Current</span>}
                    {restoredFromVersion && (
                      <span className="ml-2 text-muted-foreground">Restored from v{restoredFromVersion}</span>
                    )}
                  </p>
                  <p title={createdBy} className="truncate text-small text-muted-foreground">
                    {formatDate(createdAt)} by {createdBy}
                  </p>
                </div>
                {canRestore && !isCurrent && (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Restore version ${versionNumber}`}
                    onClick={() => setSelected({ versionNumber, expectedVersion: secret.currentVersion })}
                  >
                    Restore
                  </Button>
                )}
              </li>
            );
          })}
        </ol>
      ) : isPending ? (
        <div role="status" className="space-y-3 p-5">
          <span className="sr-only">Loading version history</span>
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-40" />
        </div>
      ) : (
        <div className="p-4">
          <Alert
            tone="error"
            action={
              <Button variant="secondary" size="sm" onClick={() => refetch()}>
                Try again
              </Button>
            }
          >
            We couldn&apos;t load the version history.
          </Alert>
        </div>
      )}

      <ConfirmDialog
        isOpen={selected !== null}
        onClose={close}
        title={`Restore version ${selected?.versionNumber ?? ""}?`}
        description={`Its value is copied into a new version, ${(selected?.expectedVersion ?? 0) + 1}, which becomes the current one. The versions you have now all stay in the history.`}
        confirmLabel="Restore version"
        isPending={restoreVersion.isPending}
        error={restoreVersion.error}
        onConfirm={() =>
          selected &&
          restoreVersion.mutate(selected, {
            onSuccess: () => {
              close();
              showToast(`Restored version ${selected.versionNumber}`);
            },
          })
        }
      />
    </Card>
  );
}
