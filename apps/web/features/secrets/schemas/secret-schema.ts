import { z } from "zod";

const MAX_VALUE_BYTES = 64 * 1024;

/** Kept exactly as typed, because spaces and line breaks can be part of a value. */
const value = z
  .string()
  .min(1, { message: "Enter a value" })
  .refine((text) => new TextEncoder().encode(text).length <= MAX_VALUE_BYTES, {
    message: "Value must be at most 64 KB",
  });

export const createSecretSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Enter a name" })
    .max(100, { message: "Name must be at most 100 characters" })
    .regex(/^[A-Za-z_][A-Za-z0-9_.-]*$/, {
      message: "Start with a letter or underscore, then use only letters, digits, _ . and -",
    }),
  description: z.string().trim().max(500, { message: "Description must be at most 500 characters" }),
  value,
});

export const secretValueSchema = z.object({ value });

export type CreateSecretFields = z.infer<typeof createSecretSchema>;
export type SecretValueFields = z.infer<typeof secretValueSchema>;
