import { eq, or } from "drizzle-orm";

import { db } from "../../config/db";
import { users } from "../../db/schema";

export const usersRepository = {
  async findById(id: string) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return user ?? null;
  },

  async findByMobile(mobile: string) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.mobile, mobile))
      .limit(1);

    return user ?? null;
  },

  async findByEmail(email: string) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return user ?? null;
  },

  async findByIdentifier(identifier: string) {
    const [user] = await db
      .select()
      .from(users)
      .where(
        or(
          eq(users.mobile, identifier),
          eq(users.email, identifier),
        ),
      )
      .limit(1);

    return user ?? null;
  },

  async updateMobileVerified(id: string) {
    const [user] = await db
      .update(users)
      .set({
        mobileVerifiedAt: new Date(),
        registrationCompletedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();

    return user ?? null;
  },
};