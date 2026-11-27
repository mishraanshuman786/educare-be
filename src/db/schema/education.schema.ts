
import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

// Course categories
export const courseCategories = pgTable(
  "course_categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    name: varchar("name", { length: 150 }).notNull().unique(),

    slug: varchar("slug", { length: 150 }).notNull().unique(),

    isActive: boolean("is_active").default(true).notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  }
);

// Courses
export const courses = pgTable(
  "courses",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    categoryId: uuid("category_id")
      .notNull()
      .references(() => courseCategories.id, {
        onDelete: "restrict",
      }),

    name: varchar("name", { length: 150 }).notNull(),

    slug: varchar("slug", { length: 150 }).notNull(),

    isActive: boolean("is_active").default(true).notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("courses_category_slug_idx").on(
      table.categoryId,
      table.slug
    ),
    index("courses_category_idx").on(table.categoryId),
  ]
);

// Student subjects
export const subjects = pgTable(
  "subjects",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    name: varchar("name", { length: 150 }).notNull().unique(),

    isActive: boolean("is_active").default(true).notNull(),
  }
);

// Boards
export const boards = pgTable(
  "boards",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    name: varchar("name", { length: 150 }).notNull().unique(),

    isActive: boolean("is_active").default(true).notNull(),
  }
);

// Qualifications
export const qualifications = pgTable(
  "qualifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    name: varchar("name", { length: 200 }).notNull().unique(),

    sortOrder: integer("sort_order").default(0).notNull(),

    isActive: boolean("is_active").default(true).notNull(),
  }
);

// Specializations
export const specializations = pgTable(
  "specializations",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    name: varchar("name", { length: 150 }).notNull().unique(),

    isActive: boolean("is_active").default(true).notNull(),
  }
);

// Experience levels
export const experienceLevels = pgTable(
  "experience_levels",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    name: varchar("name", { length: 50 }).notNull().unique(),

    sortOrder: integer("sort_order").default(0).notNull(),

    isActive: boolean("is_active").default(true).notNull(),
  }
);
