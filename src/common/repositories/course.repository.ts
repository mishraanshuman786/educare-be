
import {
  and,
  count,
  desc,
  eq,
  ilike,
  inArray,
  ne,
} from "drizzle-orm";

import { db } from "../../config/db";
import {
  courses,
  courseCategories,
  courseCategoryMappings,
} from "../../db/schema";

interface ListCoursesFilters {
  search?: string;
  categoryId?: string;
  isActive?: boolean;
  limit: number;
  offset: number;
}

export const courseRepository = {
  async findById(id: string) {
    const [course] = await db
      .select()
      .from(courses)
      .where(eq(courses.id, id))
      .limit(1);

    return course ?? null;
  },

  async findBySlug(slug: string, excludeId?: string) {
    const conditions = [eq(courses.slug, slug)];

    if (excludeId) {
      conditions.push(ne(courses.id, excludeId));
    }

    const [course] = await db
      .select()
      .from(courses)
      .where(and(...conditions))
      .limit(1);

    return course ?? null;
  },

  // FIND CATEGORIES BY IDS
  async findCategoriesByIds(categoryIds: string[]) {
    if (categoryIds.length === 0) return [];

    return db
      .select({
        id: courseCategories.id,
        name: courseCategories.name,
        slug: courseCategories.slug,
        isActive: courseCategories.isActive,
      })
      .from(courseCategories)
      .where(inArray(courseCategories.id, categoryIds));
  },

  // CREATE COURSE WITH CATEGORIES
  async create(data: {
    name: string;
    slug: string;
    categoryIds: string[];
  }) {
    return db.transaction(async (tx) => {
      const [course] = await tx
        .insert(courses)
        .values({
          name: data.name,
          slug: data.slug,
        })
        .returning();

      if (!course) {
        throw new Error("Failed to create course");
      }

      await tx.insert(courseCategoryMappings).values(
        data.categoryIds.map((categoryId) => ({
          courseId: course.id,
          categoryId,
        })),
      );

      return course;
    });
  },

  // LIST COURSES
  async list(filters: ListCoursesFilters) {
    const {
      search,
      categoryId,
      isActive,
      limit,
      offset,
    } = filters;

    const conditions = [];

    if (search) {
      conditions.push(ilike(courses.name, `%${search}%`));
    }

    if (isActive !== undefined) {
      conditions.push(eq(courses.isActive, isActive));
    }

    if (categoryId) {
      const mappings = await db
        .select({
          courseId: courseCategoryMappings.courseId,
        })
        .from(courseCategoryMappings)
        .where(eq(courseCategoryMappings.categoryId, categoryId));

      const courseIds = mappings.map((item) => item.courseId);

      if (courseIds.length === 0) {
        return { items: [], total: 0 };
      }

      conditions.push(inArray(courses.id, courseIds));
    }

    const whereCondition = conditions.length
      ? and(...conditions)
      : undefined;

    const [totalResult] = await db
      .select({ total: count() })
      .from(courses)
      .where(whereCondition);

    const items = await db
      .select()
      .from(courses)
      .where(whereCondition)
      .orderBy(desc(courses.createdAt))
      .limit(limit)
      .offset(offset);

    if (items.length === 0) {
      return {
        items: [],
        total: Number(totalResult?.total ?? 0),
      };
    }

    const courseIds = items.map((course) => course.id);

    const categoryMappings = await db
      .select({
        courseId: courseCategoryMappings.courseId,
        id: courseCategories.id,
        name: courseCategories.name,
        slug: courseCategories.slug,
        isActive: courseCategories.isActive,
      })
      .from(courseCategoryMappings)
      .innerJoin(
        courseCategories,
        eq(courseCategoryMappings.categoryId, courseCategories.id),
      )
      .where(inArray(courseCategoryMappings.courseId, courseIds));

    const result = items.map((course) => ({
      ...course,

      categories: categoryMappings
        .filter((mapping) => mapping.courseId === course.id)
        .map(({ courseId: _courseId, ...category }) => category),
    }));

    return {
      items: result,
      total: Number(totalResult?.total ?? 0),
    };
  },

  // GET COURSE WITH CATEGORIES
  async findByIdWithCategories(id: string) {
    const [course] = await db
      .select()
      .from(courses)
      .where(eq(courses.id, id))
      .limit(1);

    if (!course) return null;

    const categories = await db
      .select({
        id: courseCategories.id,
        name: courseCategories.name,
        slug: courseCategories.slug,
        isActive: courseCategories.isActive,
      })
      .from(courseCategoryMappings)
      .innerJoin(
        courseCategories,
        eq(courseCategoryMappings.categoryId, courseCategories.id),
      )
      .where(eq(courseCategoryMappings.courseId, id));

    return {
      ...course,
      categories,
    };
  },

  // UPDATE COURSE AND CATEGORIES
  async update(
    id: string,
    data: {
      name: string;
      slug: string;
      categoryIds?: string[];
    },
  ) {
    return db.transaction(async (tx) => {
      const [updatedCourse] = await tx
        .update(courses)
        .set({
          name: data.name,
          slug: data.slug,
        })
        .where(eq(courses.id, id))
        .returning();

      if (data.categoryIds !== undefined) {
        await tx
          .delete(courseCategoryMappings)
          .where(eq(courseCategoryMappings.courseId, id));

        if (data.categoryIds.length > 0) {
          await tx.insert(courseCategoryMappings).values(
            data.categoryIds.map((categoryId) => ({
              courseId: id,
              categoryId,
            })),
          );
        }
      }

      return updatedCourse ?? null;
    });
  },

  // UPDATE COURSE STATUS
  async updateStatus(id: string, isActive: boolean) {
    const [course] = await db
      .update(courses)
      .set({ isActive })
      .where(eq(courses.id, id))
      .returning();

    return course ?? null;
  },

  // DELETE COURSE
  async delete(id: string) {
    const [course] = await db
      .delete(courses)
      .where(eq(courses.id, id))
      .returning();

    return course ?? null;
  },
};
