
import { z } from "zod";

const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required")
  .max(150, "Slug cannot exceed 150 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug can contain lowercase letters, numbers and hyphens only",
  );

const categoryIdsSchema = z
  .array(z.string().uuid("Invalid category ID"))
  .min(1, "At least one category is required");

export const createCourseSchema = z.object({
  categoryIds: categoryIdsSchema,
  name: z.string().trim().min(2).max(150),
  slug: slugSchema.optional(),
});

export const updateCourseSchema = z
  .object({
    categoryIds: categoryIdsSchema.optional(),
    name: z.string().trim().min(2).max(150).optional(),
    slug: slugSchema.optional(),
  })
  .refine(
    (data) =>
      data.categoryIds !== undefined ||
      data.name !== undefined ||
      data.slug !== undefined,
    { message: "At least one field is required" },
  );

export const courseIdSchema = z.object({
  id: z.string().uuid("Invalid course ID"),
});

export const courseStatusSchema = z.object({
  isActive: z.boolean(),
});

export const listCoursesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  categoryId: z.string().uuid("Invalid category ID").optional(),
  isActive: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
export type ListCoursesQuery = z.infer<typeof listCoursesSchema>;
