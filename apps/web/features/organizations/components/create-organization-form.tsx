"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { useCreateOrganization } from "@/features/organizations/hooks/use-organizations";
import {
  createOrganizationSchema,
  type CreateOrganizationSchemaType,
} from "@/features/organizations/schemas/create-organization-schema";
import { showToast } from "@/lib/toast";

interface CreateOrganizationFormProps {
  onCreated?: () => void;
  onCancel?: () => void;
}

export function CreateOrganizationForm({ onCreated, onCancel }: CreateOrganizationFormProps) {
  const id = useId();
  const createOrganization = useCreateOrganization();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateOrganizationSchemaType>({ resolver: zodResolver(createOrganizationSchema) });

  const onSubmit = ({ name }: CreateOrganizationSchemaType) => {
    // mutateAsync, because the callbacks of mutate are skipped once the form unmounts,
    // which happens on the dashboard as soon as the first organization exists.
    return createOrganization.mutateAsync(name).then(
      () => {
        reset();
        showToast(`Created ${name}. You're now working in it.`);
        onCreated?.();
      },
      () => undefined // shown below through createOrganization.error
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <TextField
        {...register("name")}
        id={id}
        data-autofocus
        label="Organization name"
        type="text"
        autoComplete="organization"
        hint="Usually your company or team name."
        error={errors.name?.message ?? createOrganization.error?.message}
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={createOrganization.isPending}>
          Create organization
        </Button>
      </div>
    </form>
  );
}
