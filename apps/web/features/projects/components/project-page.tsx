"use client";

import Link from "next/link";
import { Monogram } from "@/components/brand/diamond";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { FactList } from "@/components/ui/fact-list";
import { Skeleton } from "@/components/ui/skeleton";
import { EnvironmentCards } from "@/features/projects/components/environment-cards";
import { ProjectActions } from "@/features/projects/components/project-actions";
import { ProjectBoundary } from "@/features/projects/components/project-boundary";
import type { Project } from "@/features/projects/types";
import { formatDate } from "@/lib/utils/format-date";

export function ProjectPage({ projectId }: { projectId: string }) {
  return (
    <ProjectBoundary projectId={projectId} skeleton={<ProjectPageSkeleton />}>
      {(project) => <ProjectDetails project={project} />}
    </ProjectBoundary>
  );
}

function ProjectDetails({ project }: { project: Project }) {
  const isArchived = project.status === "ARCHIVED";

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
        <div className="flex min-w-0 items-center gap-4">
          <Monogram name={project.name} className="h-12 w-12 text-page" />
          <div className="min-w-0">
            <h1
              title={project.name}
              className="line-clamp-2 font-display text-page font-semibold [overflow-wrap:anywhere] sm:line-clamp-1"
            >
              {project.name}
            </h1>
            <div className="mt-0.5 flex min-w-0 items-center gap-2.5">
              <Badge tone={isArchived ? "neutral" : "success"}>{isArchived ? "Archived" : "Active"}</Badge>
              <span title={project.slug} className="truncate font-mono text-meta text-muted-foreground">
                {project.slug}
              </span>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <ProjectActions project={project} />
        </div>
      </div>

      <EnvironmentCards project={project} />

      <Card aria-labelledby="project-facts-heading">
        <CardHeader id="project-facts-heading" title="Details" />
        <FactList
          facts={[
            { label: "Name", value: project.name },
            {
              label: "Description",
              value: project.description ? (
                <span className="whitespace-pre-line">{project.description}</span>
              ) : (
                <span className="text-muted-foreground">No description</span>
              ),
            },
            {
              label: "Organization",
              value: (
                <Link
                  href={`/organizations/${project.organizationId}`}
                  className="focus-ring rounded-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  {project.organizationName}
                </Link>
              ),
            },
            { label: "Slug", value: project.slug, copyText: project.slug },
            { label: "ID", value: project.id, copyText: project.id },
            { label: "Created", value: formatDate(project.createdAt) },
            { label: "Updated", value: formatDate(project.updatedAt) },
          ]}
        />
      </Card>
    </>
  );
}

function ProjectPageSkeleton() {
  return (
    <div role="status" className="space-y-6 sm:space-y-8">
      <span className="sr-only">Loading project</span>
      <div className="flex items-center gap-4">
        <Skeleton className="cut-corner h-12 w-12 shrink-0 rounded-none" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-6 w-56 max-w-full" />
          <Skeleton className="h-4 w-36" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Skeleton className="h-52" />
        <Skeleton className="h-52 max-md:hidden" />
        <Skeleton className="h-52 max-md:hidden" />
      </div>
      <Skeleton className="h-80" />
    </div>
  );
}
