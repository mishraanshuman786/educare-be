import { pgTable, uuid, uniqueIndex } from "drizzle-orm/pg-core";

import { courses } from "./education.schema";
import { subjects } from "./education.schema";

export const courseSubjects = pgTable(
  "course_subjects",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),

    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
  },
  (table) => [
    uniqueIndex("course_subject_unique_idx").on(
      table.courseId,
      table.subjectId
    ),
  ]
);