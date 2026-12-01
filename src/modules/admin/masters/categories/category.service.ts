
import { categoryRepository } from "../../../../common/repositories/masters/category.repository";
import { ApiError } from "../../../../utils/api-error";

import type {
  CreateCategoryInput,
  UpdateCategoryInput,
  ListCategoriesInput,
} from "./category.validation";

const generateSlug = (value: string) => {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 150)
    .replace(/-+$/g, "");
};

export const categoryService = {
  async create(data: CreateCategoryInput) {
    const name = data.name.trim();
    const slug = generateSlug(data.slug ?? name);

    if (!slug) {
      throw new ApiError(400, "Unable to generate a valid slug");
    }

    const existingName = await categoryRepository.findByName(name);

    if (existingName) {
      throw new ApiError(409, "Category name already exists");
    }

    const existingSlug = await categoryRepository.findBySlug(slug);

    if (existingSlug) {
      throw new ApiError(409, "Category slug already exists");
    }

    return categoryRepository.create({
      name,
      slug,
    });
  },

  async list(query: ListCategoriesInput) {
    const { page, limit, ...filters } = query;

    const result = await categoryRepository.list({
      ...filters,
      limit,
      offset: (page - 1) * limit,
    });

    return {
      categories: result.items,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    };
  },

  async getById(id: string) {
    const category = await categoryRepository.findById(id);

    if (!category) {
      throw new ApiError(404, "Category not found");
    }

    return category;
  },

  async update(id: string, data: UpdateCategoryInput) {
    const existing = await categoryRepository.findById(id);

    if (!existing) {
      throw new ApiError(404, "Category not found");
    }

    const name = data.name?.trim() ?? existing.name;

    const slug = data.slug !== undefined
      ? generateSlug(data.slug)
      : data.name !== undefined
        ? generateSlug(name)
        : existing.slug;

    if (!slug) {
      throw new ApiError(400, "Unable to generate a valid slug");
    }

    if (name !== existing.name) {
      const duplicateName = await categoryRepository.findByName(name);

      if (duplicateName) {
        throw new ApiError(409, "Category name already exists");
      }
    }

    if (slug !== existing.slug) {
      const duplicateSlug = await categoryRepository.findBySlug(slug);

      if (duplicateSlug) {
        throw new ApiError(409, "Category slug already exists");
      }
    }

    return categoryRepository.update(id, {
      name,
      slug,
    });
  },

  async updateStatus(id: string, isActive: boolean) {
    const existing = await categoryRepository.findById(id);

    if (!existing) {
      throw new ApiError(404, "Category not found");
    }

    return categoryRepository.updateStatus(id, isActive);
  },
};
