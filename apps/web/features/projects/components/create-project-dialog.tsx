"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import type { Organization } from "@/features/organizations/types";
import { ProjectForm } from "@/features/projects/components/project-form";
import { useCreateProject } from "@/features/projects/hooks/use-projects";
import { showToast } from "@/lib/toast";

interface CreateProjectDialogProps {
  organization: Organization;
  isOpen: boolean;
  onClose: () => void;
}

/** Creates a project in the given organization and opens it. */
export function CreateProjectDialog({ organization, isOpen, onClose }: CreateProjectDialogProps) {
  const router = useRouter();
  const createProject = useCreateProject(organization.id);
  const [formKey, setFormKey] = useState(0);
  const close = () => {
    setFormKey((key) => key + 1); // the next time it opens, the form is empty
    onClose();
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={close}
      title="New project"
      description={`It belongs to ${organization.name} and starts with development, staging and production.`}
    >
      <div className="mt-5">
        <ProjectForm
          key={formKey}
          submitLabel="Create project"
          onCancel={close}
          onSubmit={async (fields) => {
            const project = await createProject.mutateAsync(fields);
            close();
            showToast(`Created ${project.name}`);
            router.push(`/projects/${project.id}`);
          }}
        />
      </div>
    </Dialog>
  );
}
