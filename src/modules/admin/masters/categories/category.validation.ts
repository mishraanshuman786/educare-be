
import { z } from "zod";

const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug cannot be empty")
  .max(150, "Slug cannot exceed 150 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain lowercase letters, numbers and hyphens only",
  );

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required")
    .max(150, "Category name cannot exceed 150 characters"),

  slug: slugSchema.optional(),
});


export const updateCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Category name cannot be empty")
      .max(150, "Category name cannot exceed 150 characters")
      .optional(),

    slug: slugSchema.optional(),
  })
  .refine(
    (data) => data.name !== undefined || data.slug !== undefined,
    {
      message: "At least one field is required for update",
    },
  );

export const categoryIdSchema = z.object({
  id: z.string().uuid("Invalid category ID"),
});

export const categoryStatusSchema = z.object({
  isActive: z.boolean(),
});

export const listCategoriesSchema = z.object({
  search: z.string().trim().optional(),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  isActive: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

export type CreateCategoryInput = z.infer<
  typeof createCategorySchema
>;

export type UpdateCategoryInput = z.infer<
  typeof updateCategorySchema
>;

export type ListCategoriesInput = z.infer<
  typeof listCategoriesSchema
>;
