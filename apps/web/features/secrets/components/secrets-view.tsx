"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Archive, Plus, Search } from "lucide-react";
import { Diamond, MaskedValue } from "@/components/brand/diamond";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import type { Environment, Project } from "@/features/projects/types";
import { CreateSecretDialog } from "@/features/secrets/components/create-secret-dialog";
import { EnvironmentBoundary } from "@/features/secrets/components/environment-boundary";
import { SecretList, SecretListSkeleton } from "@/features/secrets/components/secret-list";
import { useSecrets } from "@/features/secrets/hooks/use-secrets";
import { canManageSecrets, type EnvironmentPath, type SecretStatus } from "@/features/secrets/types";
import { cn } from "@/lib/utils/cn";

const SEARCH_DELAY_MS = 250;

/** The secrets of one environment. */
export function SecretsView({ projectId, environmentId }: EnvironmentPath) {
  const path = { projectId, environmentId };
  return (
    <EnvironmentBoundary path={path}>
      {(project, environment) => <EnvironmentSecrets path={path} project={project} environment={environment} />}
    </EnvironmentBoundary>
  );
}

interface EnvironmentSecretsProps {
  path: EnvironmentPath;
  project: Project;
  environment: Environment;
}

function EnvironmentSecrets({ path, project, environment }: EnvironmentSecretsProps) {
  const [status, setStatus] = useState<SecretStatus>("ACTIVE");
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const { data: secrets, isPending, refetch } = useSecrets(path, status, search);
  const canCreate = canManageSecrets(project.role) && project.status === "ACTIVE";
  const isArchive = status === "ARCHIVED";
  const isEmpty = secrets?.length === 0 && !search && !text && !isArchive;

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(text.trim()), SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [text]);

  const archiveToggle = (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={isArchive}
      onClick={() => setStatus(isArchive ? "ACTIVE" : "ARCHIVED")}
      className={cn(isArchive && "bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground")}
    >
      <Archive className="h-3.5 w-3.5" aria-hidden="true" /> Archived
    </Button>
  );

  return (
    <>
      <PageHeader
        title={`${environment.name} secrets`}
        description={`Used by ${project.name} in ${environment.name.toLowerCase()} only.`}
        actions={
          canCreate &&
          !isEmpty && (
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> New secret
            </Button>
          )
        }
      />

      <div className="space-y-4">
        <EnvironmentTabs project={project} currentId={environment.id} />

        {isEmpty ? (
          <EmptyState
            visual={<EmptyVault />}
            title={`No secrets in ${environment.name.toLowerCase()}`}
            description={
              canCreate
                ? "Add an API key, a password or a connection string. It is encrypted before it is stored."
                : "Owners and admins can add the first one."
            }
          >
            <div className="flex flex-wrap items-center justify-center gap-2">
              {canCreate && <Button onClick={() => setIsCreating(true)}>Create a secret</Button>}
              {archiveToggle}
            </div>
          </EmptyState>
        ) : (
          <Card aria-label={isArchive ? "Archived secrets" : "Active secrets"} className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border pr-3">
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Find a secret by name"
                  placeholder="Find by name"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={100}
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  className="focus-ring h-12 w-full rounded-tl-lg bg-transparent pl-12 pr-3 text-base placeholder:text-muted-foreground focus-visible:-outline-offset-2 sm:text-body"
                />
              </div>
              {archiveToggle}
            </div>
            {secrets ? (
              <>
                {secrets.length > 0 && (
                  <SecretList
                    secrets={secrets}
                    basePath={`/projects/${path.projectId}/environments/${path.environmentId}`}
                  />
                )}
                <p
                  role="status"
                  className={
                    secrets.length > 0 ? "sr-only" : "px-5 py-10 text-center text-body text-muted-foreground"
                  }
                >
                  {secrets.length === 0 &&
                    (search ? `No ${isArchive ? "archived " : ""}secrets match "${search}".` : "No archived secrets.")}
                </p>
              </>
            ) : isPending ? (
              <SecretListSkeleton />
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
                  We couldn&apos;t load the secrets.
                </Alert>
              </div>
            )}
          </Card>
        )}
      </div>

      <CreateSecretDialog
        path={path}
        environmentName={environment.name.toLowerCase()}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      />
    </>
  );
}

function EnvironmentTabs({ project, currentId }: { project: Project; currentId: string }) {
  return (
    <nav aria-label="Environments" className="flex gap-5 border-b border-border">
      {project.environments.map(({ id, name }) => (
        <Link
          key={id}
          href={`/projects/${project.id}/environments/${id}`}
          aria-current={id === currentId ? "page" : undefined}
          className={cn(
            "focus-ring -mb-px flex h-10 items-center border-b-2 px-0.5 text-body font-medium transition-colors",
            id === currentId
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}

/** Three masked rows, the first one held in place. */
function EmptyVault() {
  return (
    <div className="w-60 space-y-2 text-muted-foreground">
      {[9, 12, 7].map((count, index) => (
        <div
          key={count}
          className={cn(
            "flex h-10 items-center gap-3 rounded-md border px-3",
            index === 0 ? "border-primary/50 bg-accent text-primary" : "border-dashed border-border opacity-70"
          )}
        >
          <Diamond isFilled={index === 0} />
          <MaskedValue count={count} />
        </div>
      ))}
    </div>
  );
}
