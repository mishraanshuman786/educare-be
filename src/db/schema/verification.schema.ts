
import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  timestamp,
  integer,
  index,
} from "drizzle-orm/pg-core";

export const otpPurposeEnum = pgEnum("otp_purpose", [
  "REGISTRATION",
  "LOGIN",
  "PASSWORD_RESET",
  "MOBILE_CHANGE",
]);

export const otpVerifications = pgTable(
  "otp_verifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    mobile: varchar("mobile", { length: 15 }).notNull(),

    purpose: otpPurposeEnum("purpose").notNull(),

    otpHash: varchar("otp_hash", { length: 255 }).notNull(),

    attempts: integer("attempts").default(0).notNull(),

    expiresAt: timestamp("expires_at", {
      withTimezone: true,
    }).notNull(),

    verifiedAt: timestamp("verified_at", {
      withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("otp_mobile_purpose_idx").on(
      table.mobile,
      table.purpose
    ),
    index("otp_expiry_idx").on(table.expiresAt),
  ]
);
