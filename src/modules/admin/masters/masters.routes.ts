import { Router } from "express";
import categoryRoutes from "../masters/categories/category.routes";

const router=Router();

router.use("/categories", categoryRoutes);

export default router;