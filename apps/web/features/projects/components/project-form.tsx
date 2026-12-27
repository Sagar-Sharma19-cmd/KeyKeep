"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/text-field";
import { projectSchema, type ProjectFields } from "@/features/projects/schemas/project-schema";
import { ApiError } from "@/lib/api/api-client";

interface ProjectFormProps {
  defaultValues?: ProjectFields;
  submitLabel: string;
  /** Rejects with the API's error, which the form then shows. */
  onSubmit: (fields: ProjectFields) => Promise<void>;
  onCancel: () => void;
}

/** Creates or edits a project. */
export function ProjectForm({ defaultValues, submitLabel, onSubmit, onCancel }: ProjectFormProps) {
  const id = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFields>({
    resolver: zodResolver(projectSchema),
    defaultValues: defaultValues ?? { name: "", description: "" },
  });

  const submit = async (fields: ProjectFields) => {
    try {
      await onSubmit(fields);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong. Please try again.";
      // A conflict is about the name, so it is shown there.
      const isConflict = error instanceof ApiError && error.status === 409;
      setError(isConflict ? "name" : "root", { message }, { shouldFocus: isConflict });
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      <TextField
        {...register("name")}
        id={`${id}-name`}
        data-autofocus
        label="Project name"
        type="text"
        autoComplete="off"
        hint="Usually the name of one application or service."
        error={errors.name?.message}
      />
      <TextAreaField
        {...register("description")}
        id={`${id}-description`}
        label="Description (optional)"
        hint="Up to 500 characters."
        error={errors.description?.message}
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
