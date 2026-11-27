import { and, desc, eq } from "drizzle-orm";

import { db } from "../../config/db";
import { otpVerifications } from "../../db/schema";

interface CreateOtpInput {
  mobile: string;
  purpose: "REGISTRATION";
  otpHash: string;
  expiresAt: Date;
}

export const otpRepository = {
  async create(data: CreateOtpInput) {
    const [otp] = await db
      .insert(otpVerifications)
      .values({
        mobile: data.mobile,
        purpose: data.purpose,
        otpHash: data.otpHash,
        expiresAt: data.expiresAt,
      })
      .returning();

    return otp;
  },

  async findLatest(mobile: string, purpose: "REGISTRATION") {
    const [otp] = await db
      .select()
      .from(otpVerifications)
      .where(
        and(
          eq(otpVerifications.mobile, mobile),
          eq(otpVerifications.purpose, purpose),
        ),
      )
      .orderBy(desc(otpVerifications.createdAt))
      .limit(1);

    return otp ?? null;
  },

  async incrementAttempts(id: string, attempts: number) {
    const [otp] = await db
      .update(otpVerifications)
      .set({ attempts })
      .where(eq(otpVerifications.id, id))
      .returning();

    return otp ?? null;
  },

  async markVerified(id: string) {
    const [otp] = await db
      .update(otpVerifications)
      .set({ verifiedAt: new Date() })
      .where(eq(otpVerifications.id, id))
      .returning();

    return otp ?? null;
  },
};