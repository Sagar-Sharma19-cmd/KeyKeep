"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button, buttonStyles } from "@/components/ui/button";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";
import { AuthHeading } from "@/features/auth/components/auth-heading";
import { GoogleSignIn } from "@/features/auth/components/google-sign-in";
import { TextLink } from "@/features/auth/components/text-link";
import { registerSchema, type RegisterSchemaType } from "@/features/auth/schemas/register-schema";
import { apiClient } from "@/lib/api/api-client";

interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  status: string;
}

export function RegisterForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [registeredUser, setRegisteredUser] = useState<RegisteredUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterSchemaType) => {
    setIsLoading(true);
    setServerError(null);

    try {
      setRegisteredUser(
        await apiClient<RegisteredUser>("/auth/register", {
          method: "POST",
          body: JSON.stringify(data),
        })
      );
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : "An unexpected registration error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  if (registeredUser) {
    return <CheckYourInbox email={registeredUser.email} />;
  }

  return (
    <div className="space-y-6">
      <AuthHeading title="Create your account">
        Already have one? <TextLink href="/login">Sign in</TextLink>
      </AuthHeading>

      <GoogleSignIn dividerLabel="or register with email" />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {serverError && <Alert tone="error">{serverError}</Alert>}

        <TextField
          {...register("name")}
          id="name"
          label="Full name"
          type="text"
          autoComplete="name"
          error={errors.name?.message}
        />
        <TextField
          {...register("email")}
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          hint="We'll send a link to verify this address."
          error={errors.email?.message}
        />
        <PasswordField
          {...register("password")}
          id="password"
          label="Password"
          autoComplete="new-password"
          hint="Use at least 8 characters."
          error={errors.password?.message}
        />

        <Button type="submit" size="lg" isLoading={isLoading} className="w-full">
          {isLoading ? "Creating account" : "Create account"}
        </Button>
      </form>
    </div>
  );
}

function CheckYourInbox({ email }: { email: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  // The form that had focus is gone, so move focus to what replaced it.
  useEffect(() => containerRef.current?.focus(), []);

  return (
    <div ref={containerRef} tabIndex={-1} className="space-y-6 outline-none">
      <MailCheck className="h-8 w-8 text-success" strokeWidth={1.75} aria-hidden="true" />
      <AuthHeading title="Check your inbox">
        Your account is created. We sent a verification link to{" "}
        <span className="font-medium text-foreground">{email}</span>. Open it before you sign in.
      </AuthHeading>

      <div className="flex flex-col gap-3">
        <Link href="/login" className={buttonStyles({ size: "lg" })}>
          Go to sign in
        </Link>
        {process.env.NODE_ENV === "development" && (
          <a
            href="http://localhost:8025"
            target="_blank"
            rel="noreferrer"
            className={buttonStyles({ variant: "secondary", size: "lg" })}
          >
            Open Mailpit (development only)
          </a>
        )}
      </div>

      <p className="text-small text-muted-foreground">
        Nothing there? Check your spam folder or{" "}
        <TextLink href="/verify-email">send a new link</TextLink>.
      </p>
    </div>
  );
}
