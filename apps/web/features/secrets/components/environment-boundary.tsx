"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { buttonStyles } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectBoundary } from "@/features/projects";
import type { Environment, Project } from "@/features/projects/types";
import type { EnvironmentPath } from "@/features/secrets/types";

interface EnvironmentBoundaryProps {
  path: EnvironmentPath;
  children: (project: Project, environment: Environment) => ReactNode;
}

/** Loads the project and finds the environment in it, for the pages that show secrets. */
export function EnvironmentBoundary({ path, children }: EnvironmentBoundaryProps) {
  return (
    <ProjectBoundary projectId={path.projectId} skeleton={<SecretsPageSkeleton />}>
      {(project) => {
        const environment = project.environments.find(({ id }) => id === path.environmentId);
        if (!environment) {
          return (
            <NotFoundAlert title="Environment not found" href={`/projects/${project.id}`} linkLabel="Open project">
              {project.name} has no environment at this address.
            </NotFoundAlert>
          );
        }
        return (
          <>
            {project.status === "ARCHIVED" && (
              <Alert tone="info">
                This project is archived, so its secrets can&apos;t be revealed or changed until it is restored.
              </Alert>
            )}
            {children(project, environment)}
          </>
        );
      }}
    </ProjectBoundary>
  );
}

interface NotFoundAlertProps {
  title: string;
  href: string;
  linkLabel: string;
  children: ReactNode;
}

export function NotFoundAlert({ title, href, linkLabel, children }: NotFoundAlertProps) {
  return (
    <Alert
      tone="error"
      title={title}
      action={
        <Link href={href} className={buttonStyles({ variant: "secondary", size: "sm" })}>
          {linkLabel}
        </Link>
      }
    >
      {children}
    </Alert>
  );
}

export function SecretsPageSkeleton() {
  return (
    <div role="status" className="space-y-6 sm:space-y-8">
      <span className="sr-only">Loading secrets</span>
      <div className="space-y-2">
        <Skeleton className="h-7 w-56 max-w-full" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}
