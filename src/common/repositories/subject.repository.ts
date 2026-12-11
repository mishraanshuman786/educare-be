import { and, asc, count, eq, ilike } from "drizzle-orm";

import { db } from "../../config/db";
import { subjects } from "../../db/schema";

interface ListSubjectsInput {
  search?: string;
  isActive?: boolean;
  limit: number;
  offset: number;
}

export const subjectRepository = {
  async create(data: { name: string }) {
    const [subject] = await db
      .insert(subjects)
      .values(data)
      .returning();

    return subject;
  },

  async findById(id: string) {
    const [subject] = await db
      .select()
      .from(subjects)
      .where(eq(subjects.id, id))
      .limit(1);

    return subject ?? null;
  },

  async findByName(name: string) {
    const [subject] = await db
      .select()
      .from(subjects)
      .where(eq(subjects.name, name))
      .limit(1);

    return subject ?? null;
  },

  async list(data: ListSubjectsInput) {
    const conditions = [];

    if (data.search) {
      conditions.push(ilike(subjects.name, `%${data.search}%`));
    }

    if (data.isActive !== undefined) {
      conditions.push(eq(subjects.isActive, data.isActive));
    }

    const whereCondition = conditions.length
      ? and(...conditions)
      : undefined;

    const [items, totalResult] = await Promise.all([
      db
        .select()
        .from(subjects)
        .where(whereCondition)
        .orderBy(asc(subjects.name))
        .limit(data.limit)
        .offset(data.offset),

      db
        .select({ total: count() })
        .from(subjects)
        .where(whereCondition),
    ]);

    return {
      items,
      total: Number(totalResult[0]?.total ?? 0),
    };
  },

  async update(id: string, data: { name?: string }) {
    const [subject] = await db
      .update(subjects)
      .set(data)
      .where(eq(subjects.id, id))
      .returning();

    return subject ?? null;
  },

  async updateStatus(id: string, isActive: boolean) {
    const [subject] = await db
      .update(subjects)
      .set({ isActive })
      .where(eq(subjects.id, id))
      .returning();

    return subject ?? null;
  },
};