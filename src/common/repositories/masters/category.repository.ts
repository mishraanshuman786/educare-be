import { and, count, desc, eq, ilike, or } from "drizzle-orm";

import { db } from "../../../config/db";
import { courseCategories } from "../../../db/schema";

interface ListCategoriesInput {
  search?: string;
  isActive?: boolean;
  limit: number;
  offset: number;
}

export const categoryRepository = {
  async create(data: { name: string; slug: string }) {
    const [category] = await db
      .insert(courseCategories)
      .values(data)
      .returning();

    return category;
  },

  async findById(id: string) {
    const [category] = await db
      .select()
      .from(courseCategories)
      .where(eq(courseCategories.id, id))
      .limit(1);

    return category ?? null;
  },

  async findByName(name: string) {
    const [category] = await db
      .select()
      .from(courseCategories)
      .where(eq(courseCategories.name, name))
      .limit(1);

    return category ?? null;
  },

  async findBySlug(slug: string) {
    const [category] = await db
      .select()
      .from(courseCategories)
      .where(eq(courseCategories.slug, slug))
      .limit(1);

    return category ?? null;
  },

  async list(data: ListCategoriesInput) {
    const conditions = [];

    if (data.search) {
      conditions.push(
        or(
          ilike(courseCategories.name, `%${data.search}%`),
          ilike(courseCategories.slug, `%${data.search}%`),
        )!,
      );
    }

    if (data.isActive !== undefined) {
      conditions.push(eq(courseCategories.isActive, data.isActive));
    }

    const whereCondition = conditions.length ? and(...conditions) : undefined;

    const [items, totalResult] = await Promise.all([
      db
        .select()
        .from(courseCategories)
        .where(whereCondition)
        .orderBy(desc(courseCategories.createdAt))
        .limit(data.limit)
        .offset(data.offset),

      db
        .select({ total: count() })
        .from(courseCategories)
        .where(whereCondition),
    ]);

    return {
      items,
      total: Number(totalResult[0]?.total ?? 0),
    };
  },

  async update(
    id: string,
    data: {
      name?: string;
      slug?: string;
    },
  ) {
    const [category] = await db
      .update(courseCategories)
      .set(data)
      .where(eq(courseCategories.id, id))
      .returning();

    return category ?? null;
  },

  async updateStatus(id: string, isActive: boolean) {
    const [category] = await db
      .update(courseCategories)
      .set({ isActive })
      .where(eq(courseCategories.id, id))
      .returning();

    return category ?? null;
  },
};
