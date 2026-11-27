
import {
  pgTable,
  uuid,
  varchar,
  text,
  date,
  decimal,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import type { InferInsertModel } from "drizzle-orm";
import { users } from "./auth.schema";


import { qualifications, specializations, experienceLevels } from "./education.schema";

import { genderEnum } from "./teacher.schema";
import { identityDocumentTypeEnum } from "./enum";

export const jobSeekerProfiles = pgTable(
  "job_seeker_profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    userId: uuid("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),

    gender: genderEnum("gender"),

    city: varchar("city", { length: 100 }),

    fullAddress: text("full_address"),

    locality: varchar("locality", { length: 150 }),

    latitude: decimal("latitude", {
      precision: 10,
      scale: 7,
    }),

    longitude: decimal("longitude", {
      precision: 10,
      scale: 7,
    }),

    qualificationId: uuid("qualification_id")
      .references(() => qualifications.id, {
        onDelete: "set null",
      }),

    specializationId: uuid("specialization_id")
      .references(() => specializations.id, {
        onDelete: "set null",
      }),

    experienceLevelId: uuid("experience_level_id")
      .references(() => experienceLevels.id, {
        onDelete: "set null",
      }),

    dateOfBirth: date("date_of_birth"),

    aadhaarEncrypted: text("aadhaar_encrypted"),

    aadhaarLast4: varchar("aadhaar_last4", { length: 4 }),
    identityDocumentType: identityDocumentTypeEnum("identity_document_type"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("job_seeker_profiles_city_idx").on(table.city),
    index("job_seeker_profiles_qualification_idx")
      .on(table.qualificationId),
  ]
);

export type JobSeekerProfileInsert = InferInsertModel<typeof jobSeekerProfiles>;
