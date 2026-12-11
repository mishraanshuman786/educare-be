import { z } from "zod";

export const createSubjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Subject name is required")
    .max(150, "Subject name cannot exceed 150 characters"),
});

export const updateSubjectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Subject name cannot be empty")
      .max(150, "Subject name cannot exceed 150 characters")
      .optional(),
  })
  .refine((data) => data.name !== undefined, {
    message: "At least one field is required for update",
  });

export const subjectIdSchema = z.object({
  id: z.string().uuid("Invalid subject ID"),
});

export const subjectStatusSchema = z.object({
  isActive: z.boolean(),
});

export const listSubjectsSchema = z.object({
  search: z.string().trim().optional(),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  isActive: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

export type CreateSubjectInput = z.infer<
  typeof createSubjectSchema
>;

export type UpdateSubjectInput = z.infer<
  typeof updateSubjectSchema
>;

export type ListSubjectsInput = z.infer<
  typeof listSubjectsSchema
>;