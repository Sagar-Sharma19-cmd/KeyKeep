"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectHero } from "@/features/dashboard/components/project-hero";
import type { Organization } from "@/features/organizations/types";
import {
  canEditProjects,
  CreateProjectDialog,
  ProjectGrid,
  ProjectsError,
  useProjects,
} from "@/features/projects";

/** One row of the grid at its widest. */
const LIMIT = 3;

/** The organization's projects, or the invitation to create the first one. */
export function WorkspaceProjects({ organization }: { organization: Organization }) {
  const { data: projects, isPending, refetch } = useProjects(organization.id);
  const [isCreating, setIsCreating] = useState(false);
  const canCreate = canEditProjects(organization.role);

  if (isPending) {
    return (
      <div role="status">
        <span className="sr-only">Loading projects</span>
        <Skeleton className="h-60" />
      </div>
    );
  }

  if (!projects) {
    return <ProjectsError message="We couldn't load the projects." onRetry={() => refetch()} />;
  }

  return (
    <>
      {projects.length === 0 ? (
        <ProjectHero
          title={canCreate ? "Create your first project" : "No projects yet"}
          description={
            canCreate
              ? "A project is one application. It keeps development, staging and production apart, and each holds its own secrets."
              : "You have view access. Projects appear here once an owner, admin or member creates one."
          }
          hasOrganization
        >
          {canCreate ? (
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> New project
            </Button>
          ) : (
            <Link href="/projects" className={buttonStyles({ variant: "secondary" })}>
              Open projects
            </Link>
          )}
        </ProjectHero>
      ) : (
        <section aria-labelledby="projects-heading">
          <div className="mb-4 flex min-h-10 items-center justify-between gap-4">
            <h2 id="projects-heading" className="font-display text-heading font-semibold">
              Projects
            </h2>
            <div className="flex items-center gap-2">
              <Link href="/projects" className={buttonStyles({ variant: "ghost" })}>
                {projects.length > LIMIT ? `All ${projects.length} projects` : "All projects"}
                <ArrowRight className="h-4 w-4 max-sm:hidden" aria-hidden="true" />
              </Link>
              {canCreate && (
                <Button aria-label="New project" onClick={() => setIsCreating(true)}>
                  <Plus className="h-4 w-4" aria-hidden="true" /> New
                </Button>
              )}
            </div>
          </div>
          <ProjectGrid projects={projects.slice(0, LIMIT)} />
        </section>
      )}
      <CreateProjectDialog
        organization={organization}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      />
    </>
  );
}
