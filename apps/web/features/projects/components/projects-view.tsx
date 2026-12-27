"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Diamond } from "@/components/brand/diamond";
import { Button, buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { OrganizationsError, useActiveOrganization } from "@/features/organizations";
import type { Organization } from "@/features/organizations/types";
import { CreateProjectDialog } from "@/features/projects/components/create-project-dialog";
import { ProjectGrid, ProjectGridSkeleton } from "@/features/projects/components/project-grid";
import { ProjectsError } from "@/features/projects/components/projects-error";
import { useProjects } from "@/features/projects/hooks/use-projects";
import { canEditProjects, type ProjectStatus } from "@/features/projects/types";
import { cn } from "@/lib/utils/cn";

const TITLE = "Projects";

/** The projects of the organization the user is working in. */
export function ProjectsView() {
  const { activeOrganization, isPending, isError, refetch } = useActiveOrganization();

  if (activeOrganization) {
    // The key starts each organization with a closed dialog and the active list.
    return <OrganizationProjects key={activeOrganization.id} organization={activeOrganization} />;
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader title={TITLE} />
      {isPending ? (
        <ProjectGridSkeleton />
      ) : isError ? (
        <OrganizationsError message="We couldn't load your organizations." onRetry={() => refetch()} />
      ) : (
        <EmptyState
          visual={<EmptyPlanes />}
          title="Create an organization first"
          description="Every project belongs to an organization, and you don't have one yet."
        >
          <Link href="/dashboard" className={buttonStyles()}>
            Set up your workspace
          </Link>
        </EmptyState>
      )}
    </div>
  );
}

function OrganizationProjects({ organization }: { organization: Organization }) {
  const [status, setStatus] = useState<ProjectStatus>("ACTIVE");
  const [isCreating, setIsCreating] = useState(false);
  const { data: projects, isPending, refetch } = useProjects(organization.id, status);
  const canCreate = canEditProjects(organization.role);

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title={TITLE}
        description="One project for each application, with its environments kept apart."
        actions={
          // The empty state has its own button.
          canCreate &&
          !(status === "ACTIVE" && projects?.length === 0) && (
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> New project
            </Button>
          )
        }
      />

      <div className="space-y-4">
        <StatusFilter status={status} onChange={setStatus} />
        {projects ? (
          projects.length > 0 ? (
            <ProjectGrid projects={projects} />
          ) : (
            <EmptyProjects status={status} canCreate={canCreate} onCreate={() => setIsCreating(true)} />
          )
        ) : isPending ? (
          <ProjectGridSkeleton />
        ) : (
          <ProjectsError message="We couldn't load the projects." onRetry={() => refetch()} />
        )}
      </div>

      <CreateProjectDialog
        organization={organization}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      />
    </div>
  );
}

const FILTERS: { value: ProjectStatus; label: string }[] = [
  { value: "ACTIVE", label: "Active" },
  { value: "ARCHIVED", label: "Archived" },
];

function StatusFilter({ status, onChange }: { status: ProjectStatus; onChange: (status: ProjectStatus) => void }) {
  return (
    <div role="group" aria-label="Show projects" className="flex gap-5 border-b border-border">
      {FILTERS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={status === value}
          onClick={() => onChange(value)}
          className={cn(
            "focus-ring -mb-px h-10 border-b-2 px-0.5 text-body font-medium transition-colors",
            status === value
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function EmptyProjects({
  status,
  canCreate,
  onCreate,
}: {
  status: ProjectStatus;
  canCreate: boolean;
  onCreate: () => void;
}) {
  if (status === "ARCHIVED") {
    return (
      <EmptyState
        visual={<EmptyPlanes />}
        title="No archived projects"
        description="Archive a project from its page when you stop working on it. You can restore it at any time."
      />
    );
  }

  return (
    <EmptyState
      visual={<EmptyPlanes />}
      title="No projects yet"
      description={
        canCreate
          ? "Create one for your first application. It starts with development, staging and production."
          : "You have view access. An owner, admin or member can create the first one."
      }
    >
      {canCreate && <Button onClick={onCreate}>Create a project</Button>}
    </EmptyState>
  );
}

/** Three stacked environments, waiting for a project. */
function EmptyPlanes() {
  return (
    <div className="relative">
      <svg viewBox="0 0 136 104" className="h-28 w-auto text-primary" fill="none" stroke="currentColor">
        <path d="M68 49l66 27-66 27L2 76z" strokeOpacity="0.25" strokeDasharray="3 4" />
        <path d="M68 25l66 27-66 27L2 52z" className="fill-card" strokeOpacity="0.5" strokeDasharray="3 4" />
        <path d="M68 1l66 27-66 27L2 28z" className="fill-accent" />
      </svg>
      <Diamond isFilled={false} className="absolute left-1/2 top-[19px] h-5 w-5 -translate-x-1/2 text-primary" />
    </div>
  );
}
