
import { Router } from "express";

import { courseController } from "./course.controller";

import { authenticate } from "../../../../middlewares/auth.middleware";
import { authorize } from "../../../../middlewares/authorize.middleware";

import { asyncHandler } from "../../../../utils/async-handler";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.post(
  "/",
  asyncHandler(courseController.create),
);

router.get(
  "/",
  asyncHandler(courseController.list),
);

router.get(
  "/:id",
  asyncHandler(courseController.getById),
);

router.patch(
  "/:id",
  asyncHandler(courseController.update),
);

router.patch(
  "/:id/status",
  asyncHandler(courseController.updateStatus),
);

router.delete("/:id", asyncHandler(courseController.hardDelete));

export default router;
