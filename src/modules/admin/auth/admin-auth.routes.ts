import { Router } from "express";

import { adminAuthController } from "./admin-auth.controller";

import { authenticate } from "../../../middlewares/auth.middleware";
import { authorize } from "../../../middlewares/authorize.middleware";

import { asyncHandler } from "../../../utils/async-handler";

const router = Router();

// Public admin authentication routes
router.post(
  "/login",
  asyncHandler(adminAuthController.login),
);

router.post(
  "/refresh",
  asyncHandler(adminAuthController.refresh),
);

router.post(
  "/logout",
  asyncHandler(adminAuthController.logout),
);

// Protected admin route
router.get(
  "/me",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(adminAuthController.getMe),
);

export default router;