CREATE TABLE "course_categories_mapping" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"category_id" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "courses" DROP CONSTRAINT "courses_category_id_course_categories_id_fk";
--> statement-breakpoint
DROP INDEX "courses_category_slug_idx";--> statement-breakpoint
DROP INDEX "courses_category_idx";--> statement-breakpoint
ALTER TABLE "course_categories_mapping" ADD CONSTRAINT "course_categories_mapping_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_categories_mapping" ADD CONSTRAINT "course_categories_mapping_category_id_course_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."course_categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "course_category_mapping_unique_idx" ON "course_categories_mapping" USING btree ("course_id","category_id");--> statement-breakpoint
CREATE INDEX "course_category_mapping_course_idx" ON "course_categories_mapping" USING btree ("course_id");--> statement-breakpoint
CREATE INDEX "course_category_mapping_category_idx" ON "course_categories_mapping" USING btree ("category_id");--> statement-breakpoint
ALTER TABLE "courses" DROP COLUMN "category_id";--> statement-breakpoint
ALTER TABLE "courses" ADD CONSTRAINT "courses_slug_unique" UNIQUE("slug");