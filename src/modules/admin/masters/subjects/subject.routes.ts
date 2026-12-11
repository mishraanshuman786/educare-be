import { Router } from "express";

import { subjectController } from "./subject.controller";

import { authenticate } from "../../../../middlewares/auth.middleware";
import { authorize } from "../../../../middlewares/authorize.middleware";

import { asyncHandler } from "../../../../utils/async-handler";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.post(
  "/",
  asyncHandler(subjectController.create),
);

router.get(
  "/",
  asyncHandler(subjectController.list),
);

router.get(
  "/:id",
  asyncHandler(subjectController.getById),
);

router.patch(
  "/:id",
  asyncHandler(subjectController.update),
);

router.patch(
  "/:id/status",
  asyncHandler(subjectController.updateStatus),
);

export default router;