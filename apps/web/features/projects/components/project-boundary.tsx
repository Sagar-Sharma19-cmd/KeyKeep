"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button, buttonStyles } from "@/components/ui/button";
import { useActiveOrganization } from "@/features/organizations";
import { ProjectsError } from "@/features/projects/components/projects-error";
import { useProject } from "@/features/projects/hooks/use-projects";
import type { Project } from "@/features/projects/types";
import { isNotFound } from "@/lib/api/api-client";
import { showToast } from "@/lib/toast";

interface ProjectBoundaryProps {
  projectId: string;
  /** Shown while the project loads. */
  skeleton: ReactNode;
  children: (project: Project) => ReactNode;
}

/** Loads the project for the pages inside it, and shows what went wrong if that fails. */
export function ProjectBoundary({ projectId, skeleton, children }: ProjectBoundaryProps) {
  const { data: project, error, refetch } = useProject(projectId);

  // Checked before data: after access is removed, details loaded earlier must not stay visible.
  if (isNotFound(error)) {
    return (
      <Alert
        tone="error"
        title="Project not found"
        action={
          <Link href="/projects" className={buttonStyles({ variant: "secondary", size: "sm" })}>
            All projects
          </Link>
        }
      >
        It doesn&apos;t exist, or you no longer have access to it.
      </Alert>
    );
  }

  if (!project) {
    return error ? (
      <ProjectsError message="We couldn't load this project." onRetry={() => refetch()} />
    ) : (
      skeleton
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <OtherOrganizationNotice project={project} />
      {children(project)}
    </div>
  );
}

/** A link can open a project outside the organization the user is working in. */
function OtherOrganizationNotice({ project }: { project: Project }) {
  const { activeOrganization, selectOrganization } = useActiveOrganization();

  if (!activeOrganization || activeOrganization.id === project.organizationId) {
    return null;
  }

  return (
    <Alert
      tone="info"
      action={
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            selectOrganization(project.organizationId);
            showToast(`Switched to ${project.organizationName}`);
          }}
        >
          Switch organization
        </Button>
      }
    >
      <span className="line-clamp-3">
        This project belongs to {project.organizationName}. You&apos;re working in {activeOrganization.name}.
      </span>
    </Alert>
  );
}
