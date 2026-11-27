CREATE TYPE "public"."identity_document_type" AS ENUM('AADHAAR', 'PASSPORT');--> statement-breakpoint
CREATE TABLE "course_subjects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "registration_completed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "user_documents" ADD COLUMN "reviewed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "user_documents" ADD COLUMN "reviewed_by" uuid;--> statement-breakpoint
ALTER TABLE "job_seeker_profiles" ADD COLUMN "identity_document_type" "identity_document_type";--> statement-breakpoint
ALTER TABLE "teacher_profiles" ADD COLUMN "identity_document_type" "identity_document_type";--> statement-breakpoint
ALTER TABLE "course_subjects" ADD CONSTRAINT "course_subjects_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_subjects" ADD CONSTRAINT "course_subjects_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "course_subject_unique_idx" ON "course_subjects" USING btree ("course_id","subject_id");--> statement-breakpoint
ALTER TABLE "user_documents" ADD CONSTRAINT "user_documents_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "user_documents_status_idx" ON "user_documents" USING btree ("status");--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_refresh_token_hash_unique" UNIQUE("refresh_token_hash");