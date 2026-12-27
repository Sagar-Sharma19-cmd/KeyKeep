"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";
import { TextLink } from "@/features/auth/components/text-link";
import { loginSchema, type LoginSchemaType } from "@/features/auth/schemas/login-schema";
import { apiClient } from "@/lib/api/api-client";
import { startSession, type SessionUser } from "@/lib/auth/session";

interface LoginResponseData {
  token: string;
  user: SessionUser;
}

export function LoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginSchemaType) => {
    setIsLoading(true);
    setServerError(null);
    setUnverifiedEmail(null);

    try {
      const response = await apiClient<LoginResponseData>("/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      });

      startSession(response.token, response.user);
      router.push("/dashboard");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected sign-in error occurred.";
      setServerError(message);
      if (message.includes("Email verification is required")) {
        setUnverifiedEmail(data.email);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {serverError && (
        <Alert tone={unverifiedEmail ? "warning" : "error"}>
          <p>{serverError}</p>
          {unverifiedEmail && (
            <p className="mt-1 [overflow-wrap:anywhere]">
              <TextLink href="/verify-email">Send a new link</TextLink> to {unverifiedEmail}
            </p>
          )}
        </Alert>
      )}

      <TextField
        {...register("email")}
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
      />
      <PasswordField
        {...register("password")}
        id="password"
        label="Password"
        autoComplete="current-password"
        error={errors.password?.message}
      />

      <Button type="submit" size="lg" isLoading={isLoading} className="w-full">
        {isLoading ? "Signing in" : "Sign in"}
      </Button>

      <p className="text-small">
        <TextLink href="/forgot-password">Forgot password?</TextLink>
      </p>
    </form>
  );
}
