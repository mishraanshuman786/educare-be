
import {
  pgTable,
  uuid,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { studentProfiles } from "./student.schema";
import { subjects } from "./education.schema";

export const studentSubjects = pgTable(
  "student_subjects",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    studentProfileId: uuid("student_profile_id")
      .notNull()
      .references(() => studentProfiles.id, {
        onDelete: "cascade",
      }),

    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, {
        onDelete: "restrict",
      }),
  },
  (table) => [
    uniqueIndex("student_subject_unique_idx").on(
      table.studentProfileId,
      table.subjectId
    ),
  ]
);
