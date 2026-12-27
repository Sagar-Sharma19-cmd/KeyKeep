import { z } from "zod";

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Name must be at least 2 characters" })
    .max(100, { message: "Name must be at most 100 characters" }),
  description: z.string().trim().max(500, { message: "Description must be at most 500 characters" }),
});

export type ProjectFields = z.infer<typeof projectSchema>;
