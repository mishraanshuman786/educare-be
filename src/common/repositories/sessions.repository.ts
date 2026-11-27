import { eq, and, isNull } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "../../config/db";
import { sessions } from "../../db/schema";

interface CreateSessionInput {
    id?:string;
  userId: string;
  refreshTokenHash: string;
  userAgent?: string;
  ipAddress?: string;
  expiresAt: Date;
}

export const sessionsRepository = {
  async create(data: CreateSessionInput) {
    const [session] = await db
      .insert(sessions)
      .values({
        id: data.id ?? randomUUID(),
        userId: data.userId,
        refreshTokenHash: data.refreshTokenHash,
        userAgent: data.userAgent,
        ipAddress: data.ipAddress,
        expiresAt: data.expiresAt,
      })
      .returning();

    return session;
  },

  async findById(id: string) {
    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, id))
      .limit(1);

    return session ?? null;
  },

  async findActiveById(id: string) {
    const [session] = await db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.id, id),
          isNull(sessions.revokedAt),
        ),
      )
      .limit(1);

    return session ?? null;
  },

  async updateRefreshToken(
    id: string,
    refreshTokenHash: string,
    expiresAt: Date,
  ) {
    const [session] = await db
      .update(sessions)
      .set({
        refreshTokenHash,
        expiresAt,
      })
      .where(eq(sessions.id, id))
      .returning();

    return session ?? null;
  },

  async revoke(id: string) {
    const [session] = await db
      .update(sessions)
      .set({
        revokedAt: new Date(),
      })
      .where(eq(sessions.id, id))
      .returning();

    return session ?? null;
  },

  async revokeAllForUser(userId: string) {
    return db
      .update(sessions)
      .set({
        revokedAt: new Date(),
      })
      .where(
        and(
          eq(sessions.userId, userId),
         isNull(sessions.revokedAt),
        ),
      );
  },
};