"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import {
  resendVerificationSchema,
  type ResendVerificationSchemaType,
} from "@/features/auth/schemas/verify-email-schema";
import { apiClient } from "@/lib/api/api-client";

export function ResendVerificationForm() {
  const [result, setResult] = useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [isSending, setIsSending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResendVerificationSchemaType>({
    resolver: zodResolver(resendVerificationSchema),
  });

  const onSubmit = async (data: ResendVerificationSchemaType) => {
    setIsSending(true);
    setResult(null);
    try {
      const response = await apiClient<{ message: string }>("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify(data),
      });
      setResult({ tone: "success", message: response.message });
    } catch (err: unknown) {
      setResult({
        tone: "error",
        message: err instanceof Error ? err.message : "The verification link could not be sent.",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {result && <Alert tone={result.tone}>{result.message}</Alert>}
      <TextField
        {...register("email")}
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
      />
      <Button type="submit" size="lg" isLoading={isSending} className="w-full">
        {isSending ? "Sending" : "Send verification link"}
      </Button>
    </form>
  );
}
