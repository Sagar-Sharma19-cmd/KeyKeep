"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { CreateOrganizationForm } from "@/features/organizations/components/create-organization-form";

interface CreateOrganizationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

export function CreateOrganizationDialog({ isOpen, onClose, onCreated }: CreateOrganizationDialogProps) {
  const [formKey, setFormKey] = useState(0);

  const close = () => {
    setFormKey((key) => key + 1); // the next time it opens, the form is empty
    onClose();
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={close}
      title="New organization"
      description="You'll be its owner, and it becomes the one you're working in."
    >
      <div className="mt-5">
        <CreateOrganizationForm
          key={formKey}
          onCancel={close}
          onCreated={() => {
            close();
            onCreated?.();
          }}
        />
      </div>
    </Dialog>
  );
}
