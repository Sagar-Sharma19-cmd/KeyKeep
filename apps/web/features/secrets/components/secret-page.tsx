"use client";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { FactList } from "@/components/ui/fact-list";
import type { Environment, Project } from "@/features/projects/types";
import {
  EnvironmentBoundary,
  NotFoundAlert,
  SecretsPageSkeleton,
} from "@/features/secrets/components/environment-boundary";
import { SecretActions } from "@/features/secrets/components/secret-actions";
import { SecretHistory } from "@/features/secrets/components/secret-history";
import { SecretValueCard } from "@/features/secrets/components/secret-value-card";
import { useSecret } from "@/features/secrets/hooks/use-secrets";
import {
  canManageSecrets,
  canRevealSecrets,
  type EnvironmentPath,
  type Secret,
} from "@/features/secrets/types";
import { isNotFound } from "@/lib/api/api-client";
import { formatDate } from "@/lib/utils/format-date";

interface SecretPageProps extends EnvironmentPath {
  secretId: string;
}

export function SecretPage({ projectId, environmentId, secretId }: SecretPageProps) {
  const path = { projectId, environmentId };
  return (
    <EnvironmentBoundary path={path}>
      {(project, environment) => (
        <SecretLoader path={path} secretId={secretId} project={project} environment={environment} />
      )}
    </EnvironmentBoundary>
  );
}

interface SecretContextProps {
  path: EnvironmentPath;
  project: Project;
  environment: Environment;
}

function SecretLoader({ secretId, ...context }: SecretContextProps & { secretId: string }) {
  const { path, environment } = context;
  const { data: secret, error, refetch } = useSecret(path, secretId);

  if (isNotFound(error)) {
    return (
      <NotFoundAlert
        title="Secret not found"
        href={`/projects/${path.projectId}/environments/${path.environmentId}`}
        linkLabel="All secrets"
      >
        {environment.name} has no secret at this address.
      </NotFoundAlert>
    );
  }

  if (!secret) {
    return error ? (
      <Alert
        tone="error"
        action={
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            Try again
          </Button>
        }
      >
        We couldn&apos;t load this secret.
      </Alert>
    ) : (
      <SecretsPageSkeleton />
    );
  }

  return <SecretDetails secret={secret} {...context} />;
}

function SecretDetails({ secret, path, project, environment }: SecretContextProps & { secret: Secret }) {
  const isArchived = secret.status === "ARCHIVED";
  const canManage = canManageSecrets(project.role) && project.status === "ACTIVE";
  const blockedReason = !canRevealSecrets(project.role)
    ? "You have view access, which doesn't include revealing values."
    : isArchived
      ? "Archived secrets can't be revealed."
      : project.status === "ARCHIVED"
        ? "Secrets of archived projects can't be revealed."
        : null;

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
        <div className="min-w-0">
          <h1
            title={secret.name}
            className="line-clamp-2 font-mono text-lead font-semibold [overflow-wrap:anywhere]"
          >
            {secret.name}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <Badge tone={isArchived ? "neutral" : "success"}>{isArchived ? "Archived" : "Active"}</Badge>
            <span className="text-small text-muted-foreground">
              Version {secret.currentVersion} in {environment.name.toLowerCase()}
            </span>
          </div>
        </div>
        {canManage && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <SecretActions path={path} secret={secret} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 space-y-6">
          <SecretValueCard
            key={`${secret.currentVersion}-${blockedReason}`}
            path={path}
            secret={secret}
            blockedReason={blockedReason}
          />
          <Card aria-labelledby="secret-facts-heading">
            <CardHeader id="secret-facts-heading" title="Details" />
            <FactList
              facts={[
                {
                  label: "Description",
                  value: secret.description ? (
                    <span className="whitespace-pre-line">{secret.description}</span>
                  ) : (
                    <span className="text-muted-foreground">No description</span>
                  ),
                },
                { label: "Name", value: secret.name, copyText: secret.name },
                { label: "ID", value: secret.id, copyText: secret.id },
                { label: "Created", value: formatDate(secret.createdAt) },
                { label: "Updated", value: formatDate(secret.updatedAt) },
                ...(secret.archivedAt ? [{ label: "Archived", value: formatDate(secret.archivedAt) }] : []),
              ]}
            />
          </Card>
        </div>
        <SecretHistory path={path} secret={secret} canRestore={canManage && !isArchived} />
      </div>
    </>
  );
}
