
import { Router } from "express";

import { authController } from "./auth.controller";

import { authenticate } from "../../middlewares/auth.middleware";
import { asyncHandler } from "../../utils/async-handler";

const router = Router();

// REGISTRATION
router.post(
  "/register/student",
  asyncHandler(authController.registerStudent),
);

router.post(
  "/register/teacher",
  asyncHandler(authController.registerTeacher),
);

router.post(
  "/register/job-seeker",
  asyncHandler(authController.registerJobSeeker),
);

// OTP
router.post(
  "/otp/send",
  asyncHandler(authController.sendOtp),
);

router.post(
  "/otp/verify",
  asyncHandler(authController.verifyOtp),
);

// AUTHENTICATION
router.post(
  "/login",
  asyncHandler(authController.login),
);

router.post(
  "/refresh",
  asyncHandler(authController.refresh),
);

router.post(
  "/logout",
  asyncHandler(authController.logout),
);

// AUTHENTICATED USER
router.get(
  "/me",
  authenticate,
  asyncHandler(authController.me),
);

export default router;
