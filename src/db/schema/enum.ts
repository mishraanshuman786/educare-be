import { pgEnum } from "drizzle-orm/pg-core";


export const identityDocumentTypeEnum = pgEnum(
  "identity_document_type",
  ["AADHAAR", "PASSPORT"]
);