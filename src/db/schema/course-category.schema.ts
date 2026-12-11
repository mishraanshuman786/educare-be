import {uuid, pgTable, uniqueIndex, index} from "drizzle-orm/pg-core";
import {courses, courseCategories} from "./education.schema";

export const courseCategoryMappings=pgTable( "course_categories_mapping",{
  id:uuid("id").primaryKey().defaultRandom(),
  courseId: uuid("course_id").notNull().references(()=>courses.id,{onDelete:"cascade"}),
  categoryId: uuid("category_id").notNull().references(()=>courseCategories.id, {onDelete:"cascade"}),

},(table)=>[
    uniqueIndex("course_category_mapping_unique_idx").on(
      table.courseId,
      table.categoryId,
    ),
    index("course_category_mapping_course_idx").on(table.courseId),
    index("course_category_mapping_category_idx").on(table.categoryId),
],);