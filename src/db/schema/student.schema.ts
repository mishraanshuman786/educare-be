
import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  decimal,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

import { users } from "./auth.schema";

import { courses, boards } from "./education.schema";

// Class mode
export const classModeEnum = pgEnum("class_mode", [
  "OFFLINE_HOME_TUITION",
  "ONLINE_ONE_ON_ONE",
  "BOTH_FLEXIBLE",
]);

// Student ID document selection
export const studentIdTypeEnum = pgEnum("student_id_type", [
  "AADHAAR",
  "SCHOOL_ID",
]);

export const studentProfiles = pgTable(
  "student_profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    userId: uuid("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),

    guardianName: varchar("guardian_name", { length: 150 })
      .notNull(),

    classMode: classModeEnum("class_mode"),

    courseId: uuid("course_id")
      .references(() => courses.id, { onDelete: "set null" }),

    boardId: uuid("board_id")
      .references(() => boards.id, { onDelete: "set null" }),

    specialRequirement: text("special_requirement"),

    city: varchar("city", { length: 100 }),

    locality: varchar("locality", { length: 150 }),

    fullAddress: text("full_address"),

    latitude: decimal("latitude", {
      precision: 10,
      scale: 7,
    }),

    longitude: decimal("longitude", {
      precision: 10,
      scale: 7,
    }),

    // Aadhaar is encrypted, never stored as plaintext.
    aadhaarEncrypted: text("aadhaar_encrypted"),

    aadhaarLast4: varchar("aadhaar_last4", { length: 4 }),

    schoolIdNumber: varchar("school_id_number", { length: 50 }),

    idType: studentIdTypeEnum("id_type"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("student_profiles_city_idx").on(table.city),
    index("student_profiles_course_idx").on(table.courseId),
  ]
);
