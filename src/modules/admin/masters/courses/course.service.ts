
import { courseRepository } from "../../../../common/repositories/course.repository";
import { ApiError } from "../../../../utils/api-error";

import type {
  CreateCourseInput,
  UpdateCourseInput,
  ListCoursesQuery,
} from "./course.validation";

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

const validateCategories = async (categoryIds: string[]) => {
  const uniqueIds = [...new Set(categoryIds)];

  if (uniqueIds.length !== categoryIds.length) {
    throw new ApiError(400, "Duplicate category IDs are not allowed");
  }

  const categories =
    await courseRepository.findCategoriesByIds(uniqueIds);

  if (categories.length !== uniqueIds.length) {
    throw new ApiError(
      400,
      "One or more course categories were not found",
    );
  }

  if (categories.some((category) => !category.isActive)) {
    throw new ApiError(
      400,
      "Cannot assign an inactive category to a course",
    );
  }

  return uniqueIds;
};

const isUniqueViolation = (error: unknown) => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
};

export const courseService = {
  // CREATE COURSE
  async create(data: CreateCourseInput) {
    const name = data.name.trim();
    const slug = generateSlug(data.slug ?? name);

    if (!slug) {
      throw new ApiError(400, "Unable to generate a valid course slug");
    }

    const categoryIds = await validateCategories(data.categoryIds);

    const existingSlug = await courseRepository.findBySlug(slug);

    if (existingSlug) {
      throw new ApiError(409, "Course slug already exists");
    }

    try {
      const course = await courseRepository.create({
        name,
        slug,
        categoryIds,
      });

      return courseRepository.findByIdWithCategories(course.id);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ApiError(409, "Course slug already exists");
      }

      throw error;
    }
  },

  // LIST COURSES
  async list(query: ListCoursesQuery) {
    const { page, limit, ...filters } = query;

    const result = await courseRepository.list({
      ...filters,
      limit,
      offset: (page - 1) * limit,
    });

    return {
      courses: result.items,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    };
  },

  // GET COURSE BY ID
  async getById(id: string) {
    const course =
      await courseRepository.findByIdWithCategories(id);

    if (!course) {
      throw new ApiError(404, "Course not found");
    }

    return course;
  },

  // UPDATE COURSE
  async update(id: string, data: UpdateCourseInput) {
    const existing = await courseRepository.findById(id);

    if (!existing) {
      throw new ApiError(404, "Course not found");
    }

    const name = data.name?.trim() ?? existing.name;

    const slug =
      data.slug !== undefined
        ? generateSlug(data.slug)
        : data.name !== undefined
          ? generateSlug(name)
          : existing.slug;

    if (!slug) {
      throw new ApiError(400, "Unable to generate a valid course slug");
    }

    if (slug !== existing.slug) {
      const duplicateSlug = await courseRepository.findBySlug(slug, id);

      if (duplicateSlug) {
        throw new ApiError(409, "Course slug already exists");
      }
    }

    const categoryIds =
      data.categoryIds !== undefined
        ? await validateCategories(data.categoryIds)
        : undefined;

    try {
      await courseRepository.update(id, {
        name,
        slug,
        categoryIds,
      });

      return courseRepository.findByIdWithCategories(id);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ApiError(409, "Course slug already exists");
      }

      throw error;
    }
  },

  // ACTIVATE / DEACTIVATE COURSE
  async updateStatus(id: string, isActive: boolean) {
    const existing = await courseRepository.findById(id);

    if (!existing) {
      throw new ApiError(404, "Course not found");
    }

    if (isActive) {
      const course =
        await courseRepository.findByIdWithCategories(id);

      if (!course || course.categories.length === 0) {
        throw new ApiError(
          400,
          "Assign at least one category before activating this course",
        );
      }

      await validateCategories(
        course.categories.map((category) => category.id),
      );
    }

    await courseRepository.updateStatus(id, isActive);

    return courseRepository.findByIdWithCategories(id);
  },

  // PERMANENT DELETE
  async hardDelete(id: string) {
    const existing = await courseRepository.findById(id);

    if (!existing) {
      throw new ApiError(404, "Course not found");
    }

    const deletedCourse = await courseRepository.delete(id);

    if (!deletedCourse) {
      throw new ApiError(404, "Course not found");
    }

    return {
      id: deletedCourse.id,
      name: deletedCourse.name,
    };
  },
};
