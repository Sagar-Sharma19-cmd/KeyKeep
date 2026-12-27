"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TextAreaField, TextField } from "@/components/ui/text-field";
import { createSecret } from "@/features/secrets/api/secrets-api";
import { SecretValueField } from "@/features/secrets/components/secret-value-field";
import { useSecretCache } from "@/features/secrets/hooks/use-secrets";
import { createSecretSchema, type CreateSecretFields } from "@/features/secrets/schemas/secret-schema";
import type { EnvironmentPath } from "@/features/secrets/types";
import { ApiError } from "@/lib/api/api-client";
import { showToast } from "@/lib/toast";

interface CreateSecretDialogProps {
  path: EnvironmentPath;
  environmentName: string;
  isOpen: boolean;
  onClose: () => void;
}

export function CreateSecretDialog({ path, environmentName, isOpen, onClose }: CreateSecretDialogProps) {
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="New secret"
      description={`It is stored encrypted, in ${environmentName} only.`}
    >
      {/* Mounted only while open, so a typed value is forgotten when the dialog closes. */}
      {isOpen && <CreateSecretForm path={path} onClose={onClose} />}
    </Dialog>
  );
}

function CreateSecretForm({ path, onClose }: Pick<CreateSecretDialogProps, "path" | "onClose">) {
  const id = useId();
  const { store } = useSecretCache(path);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateSecretFields>({
    resolver: zodResolver(createSecretSchema),
    defaultValues: { name: "", description: "", value: "" },
  });

  const submit = async (fields: CreateSecretFields) => {
    try {
      const secret = await createSecret(path, fields);
      onClose();
      showToast(`Created ${secret.name}`);
      await store(secret);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong. Please try again.";
      // A conflict is nearly always about the name, so it is shown there.
      const isConflict = error instanceof ApiError && error.status === 409;
      setError(isConflict ? "name" : "root", { message }, { shouldFocus: isConflict });
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="mt-5 space-y-5">
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      <TextField
        {...register("name")}
        id={`${id}-name`}
        data-autofocus
        label="Name"
        type="text"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        className="font-mono"
        hint="For example DATABASE_URL. It can't be changed later."
        error={errors.name?.message}
      />
      <SecretValueField
        {...register("value")}
        id={`${id}-value`}
        label="Value"
        error={errors.value?.message}
      />
      <TextAreaField
        {...register("description")}
        id={`${id}-description`}
        label="Description (optional)"
        rows={2}
        hint="Not encrypted, so don't put the value here."
        error={errors.description?.message}
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          Create secret
        </Button>
      </div>
    </form>
  );
}
