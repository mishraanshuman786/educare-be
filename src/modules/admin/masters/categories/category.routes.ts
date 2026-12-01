
import { Router } from "express";

import { categoryController } from "./category.controller";

import { authenticate } from "../../../../middlewares/auth.middleware";
import { authorize } from "../../../../middlewares/authorize.middleware";

import { asyncHandler } from "../../../../utils/async-handler";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.post(
  "/",
  asyncHandler(categoryController.create),
);

router.get(
  "/",
  asyncHandler(categoryController.list),
);

router.get(
  "/:id",
  asyncHandler(categoryController.getById),
);

router.patch(
  "/:id",
  asyncHandler(categoryController.update),
);

router.patch(
  "/:id/status",
  asyncHandler(categoryController.updateStatus),
);

export default router;
