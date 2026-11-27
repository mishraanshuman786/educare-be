
import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

import { users } from "./auth.schema";

export const documentTypeEnum = pgEnum("document_type", [
  "PROFILE_PHOTO",
  "AADHAAR_FRONT",
  "AADHAAR_BACK",
  "SCHOOL_ID_FRONT",
  "SCHOOL_ID_BACK",
  "PASSPORT_FRONT",
  "PASSPORT_BACK",
]);

export const documentStatusEnum = pgEnum("document_status", [
  "PENDING",
  "APPROVED",
  "REJECTED",
]);

export const userDocuments = pgTable(
  "user_documents",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, {
        onDelete: "cascade",
      }),

    documentType: documentTypeEnum("document_type").notNull(),

    fileName: varchar("file_name", { length: 255 }),

    fileKey: text("file_key").notNull(),

    mimeType: varchar("mime_type", { length: 100 }).notNull(),

    fileSize: integer("file_size").notNull(),

    status: documentStatusEnum("status")
      .default("PENDING")
      .notNull(),

    rejectionReason: text("rejection_reason"),
    reviewedAt: timestamp("reviewed_at", {
  withTimezone: true,
}),

reviewedBy: uuid("reviewed_by").references(() => users.id, {
  onDelete: "set null",
}),

    uploadedAt: timestamp("uploaded_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("user_documents_user_idx").on(table.userId),
    index("user_documents_status_idx").on(table.status),
    index("user_documents_type_idx").on(table.documentType),
  ]
);
