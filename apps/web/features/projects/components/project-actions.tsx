"use client";

import { useState } from "react";
import { Archive, Pencil, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { ProjectForm } from "@/features/projects/components/project-form";
import { useChangeProjectStatus, useUpdateProject } from "@/features/projects/hooks/use-projects";
import { canArchiveProjects, canEditProjects, type Project } from "@/features/projects/types";
import { showToast } from "@/lib/toast";

/** The buttons a member's role allows, with the dialogs they open. */
export function ProjectActions({ project }: { project: Project }) {
  const [openDialog, setOpenDialog] = useState<"edit" | "status" | null>(null);
  const isArchived = project.status === "ARCHIVED";
  const close = () => setOpenDialog(null);

  return (
    <>
      {canEditProjects(project.role) && !isArchived && (
        <Button variant="secondary" onClick={() => setOpenDialog("edit")}>
          <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
        </Button>
      )}
      {canArchiveProjects(project.role) && (
        <Button variant={isArchived ? "primary" : "ghost"} onClick={() => setOpenDialog("status")}>
          {isArchived ? (
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Archive className="h-4 w-4" aria-hidden="true" />
          )}
          {isArchived ? "Restore" : "Archive"}
        </Button>
      )}
      <EditDialog project={project} isOpen={openDialog === "edit"} onClose={close} />
      <StatusDialog project={project} isOpen={openDialog === "status"} onClose={close} />
    </>
  );
}

interface ProjectDialogProps {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
}

function EditDialog({ project, isOpen, onClose }: ProjectDialogProps) {
  const updateProject = useUpdateProject(project.id);

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Edit project"
      description="The slug and ID stay the same when you change the name."
    >
      {/* Mounted only while open, so it always starts from the saved values. */}
      {isOpen && (
        <div className="mt-5">
          <ProjectForm
            submitLabel="Save changes"
            defaultValues={{ name: project.name, description: project.description ?? "" }}
            onCancel={onClose}
            onSubmit={async (fields) => {
              const { name } = await updateProject.mutateAsync(fields);
              onClose();
              showToast(`Saved ${name}`);
            }}
          />
        </div>
      )}
    </Dialog>
  );
}

function StatusDialog({ project, isOpen, onClose }: ProjectDialogProps) {
  const changeStatus = useChangeProjectStatus(project.id);
  const isArchived = project.status === "ARCHIVED";
  const close = () => {
    changeStatus.reset();
    onClose();
  };

  const confirm = () =>
    changeStatus.mutate(isArchived ? "ACTIVE" : "ARCHIVED", {
      onSuccess: ({ name }) => {
        close();
        showToast(isArchived ? `Restored ${name}` : `Archived ${name}`);
      },
    });

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={close}
      title={isArchived ? "Restore this project?" : "Archive this project?"}
      description={
        isArchived
          ? `${project.name} becomes active, and it and its secrets can be used again.`
          : `${project.name} moves to the archived list. It can't be edited and its secrets can't be used. Nothing is deleted, and an owner or admin can restore it.`
      }
      confirmLabel={isArchived ? "Restore project" : "Archive project"}
      isPending={changeStatus.isPending}
      error={changeStatus.error}
      onConfirm={confirm}
    />
  );
}
