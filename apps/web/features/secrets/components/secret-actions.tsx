"use client";

import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Archive, Pencil, RotateCcw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { createSecretVersion } from "@/features/secrets/api/secrets-api";
import { SecretValueField } from "@/features/secrets/components/secret-value-field";
import { useChangeSecretStatus, useSecretCache } from "@/features/secrets/hooks/use-secrets";
import { secretValueSchema, type SecretValueFields } from "@/features/secrets/schemas/secret-schema";
import type { EnvironmentPath, Secret } from "@/features/secrets/types";
import { showToast } from "@/lib/toast";

interface SecretActionsProps {
  path: EnvironmentPath;
  secret: Secret;
}

/** Render this only for people who may manage secrets. */
export function SecretActions({ path, secret }: SecretActionsProps) {
  const [openDialog, setOpenDialog] = useState<"value" | "status" | null>(null);
  const changeStatus = useChangeSecretStatus(path, secret.id);
  const isArchived = secret.status === "ARCHIVED";
  const close = () => {
    changeStatus.reset();
    setOpenDialog(null);
  };

  return (
    <>
      {!isArchived && (
        <Button variant="secondary" onClick={() => setOpenDialog("value")}>
          <Pencil className="h-4 w-4" aria-hidden="true" /> Change value
        </Button>
      )}
      <Button variant={isArchived ? "primary" : "ghost"} onClick={() => setOpenDialog("status")}>
        {isArchived ? (
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Archive className="h-4 w-4" aria-hidden="true" />
        )}
        {isArchived ? "Restore" : "Archive"}
      </Button>

      <Dialog
        isOpen={openDialog === "value"}
        onClose={close}
        title="Change value"
        description="This adds a new version. Earlier versions stay in the history."
      >
        {/* Mounted only while open, so a typed value is forgotten when the dialog closes. */}
        {openDialog === "value" && <ChangeValueForm path={path} secret={secret} onClose={close} />}
      </Dialog>

      <ConfirmDialog
        isOpen={openDialog === "status"}
        onClose={close}
        title={isArchived ? "Restore this secret?" : "Archive this secret?"}
        description={
          isArchived
            ? `${secret.name} becomes active, and its value can be revealed and changed again.`
            : `${secret.name} moves to the archived list, and its value can't be revealed or changed. Nothing is deleted, and an owner or admin can restore it.`
        }
        confirmLabel={isArchived ? "Restore secret" : "Archive secret"}
        isPending={changeStatus.isPending}
        error={changeStatus.error}
        onConfirm={() =>
          changeStatus.mutate(isArchived ? "ACTIVE" : "ARCHIVED", {
            onSuccess: ({ name }) => {
              close();
              showToast(isArchived ? `Restored ${name}` : `Archived ${name}`);
            },
          })
        }
      />
    </>
  );
}

function ChangeValueForm({ path, secret, onClose }: SecretActionsProps & { onClose: () => void }) {
  const id = useId();
  const { store, refresh } = useSecretCache(path);
  // Fixed when the form opens, so a colleague's later change is reported instead of replaced.
  const [expectedVersion] = useState(secret.currentVersion);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SecretValueFields>({ resolver: zodResolver(secretValueSchema), defaultValues: { value: "" } });

  const submit = async ({ value }: SecretValueFields) => {
    try {
      const updated = await createSecretVersion(path, secret.id, { value, expectedVersion });
      onClose();
      showToast(`Saved version ${updated.currentVersion}`);
      await store(updated);
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "Something went wrong. Please try again.",
      });
      void refresh();
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="mt-5 space-y-5">
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      <SecretValueField
        {...register("value")}
        id={`${id}-value`}
        data-autofocus
        label="New value"
        error={errors.value?.message}
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          Save as version {expectedVersion + 1}
        </Button>
      </div>
    </form>
  );
}
