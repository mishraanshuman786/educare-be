import { Router } from "express";
import categoryRoutes from "../masters/categories/category.routes";
import courseRoutes from "../masters/courses/course.routes";
import subjectRoutes from "../masters/subjects/subject.routes";

const router=Router();

router.use("/categories", categoryRoutes);
router.use("/courses", courseRoutes);
router.use("/subjects", subjectRoutes);

export default router;