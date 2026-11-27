import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  timestamp,
  boolean,
  index,
} from "drizzle-orm/pg-core";

// User roles
export const userRoleEnum = pgEnum("user_role", [
  "STUDENT",
  "TEACHER",
  "JOB_SEEKER",
  "ADMIN",
  "MANAGER",
]);

// Account status
export const userStatusEnum = pgEnum("user_status", [
  "DRAFT",
  "PENDING_VERIFICATION",
  "ACTIVE",
  "SUSPENDED",
  "REJECTED",
]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    fullName: varchar("full_name", { length: 150 }).notNull(),

    mobile: varchar("mobile", { length: 15 }).notNull().unique(),

    email: varchar("email", { length: 255 }).unique(),

    passwordHash: varchar("password_hash", { length: 255 }).notNull(),

    role: userRoleEnum("role").notNull(),

    status: userStatusEnum("status").default("DRAFT").notNull(),

    mobileVerifiedAt: timestamp("mobile_verified_at", {
      withTimezone: true,
    }),

    emailVerifiedAt: timestamp("email_verified_at", {
      withTimezone: true,
    }),

    termsAcceptedAt: timestamp("terms_accepted_at", {
      withTimezone: true,
    }),

    termsVersion: varchar("terms_version", { length: 30 }),

    privacyPolicyVersion: varchar("privacy_policy_version", {
      length: 30,
    }),

    isActive: boolean("is_active").default(true).notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
    registrationCompletedAt: timestamp("registration_completed_at", {
      withTimezone: true,
    }),
  },
  (table) => [
    index("users_role_idx").on(table.role),
    index("users_status_idx").on(table.status),
  ],
);
