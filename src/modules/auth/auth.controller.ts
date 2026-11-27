
import type { Request, Response } from "express";

import { authService } from "./auth.service";

import {
  studentRegistrationSchema,
  teacherRegistrationSchema,
  jobSeekerRegistrationSchema,
  loginSchema,
  sendOtpSchema,
  verifyOtpSchema,
} from "./auth.validation";

import { sendResponse } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";
import { durationToMilliseconds } from "../../utils/time";

import { env } from "../../config/env";

const refreshCookieBaseOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/v1/auth",
};

const refreshCookieOptions = {
  ...refreshCookieBaseOptions,
  maxAge: durationToMilliseconds(env.REFRESH_TOKEN_EXPIRES_IN),
};

export const authController = {
  // STUDENT REGISTRATION
  async registerStudent(req: Request, res: Response) {
    const validatedData = studentRegistrationSchema.parse(req.body);

    const result = await authService.registerStudent(validatedData);

    return sendResponse(res, {
      statusCode: 201,
      message: "Student registration initiated successfully",
      data: result,
    });
  },

  // TEACHER REGISTRATION
  async registerTeacher(req: Request, res: Response) {
    const validatedData = teacherRegistrationSchema.parse(req.body);

    const result = await authService.registerTeacher(validatedData);

    return sendResponse(res, {
      statusCode: 201,
      message: "Teacher registration initiated successfully",
      data: result,
    });
  },

  // JOB SEEKER REGISTRATION
  async registerJobSeeker(req: Request, res: Response) {
    const validatedData = jobSeekerRegistrationSchema.parse(req.body);

    const result = await authService.registerJobSeeker(validatedData);

    return sendResponse(res, {
      statusCode: 201,
      message: "Job seeker registration initiated successfully",
      data: result,
    });
  },

  // SEND OTP
  async sendOtp(req: Request, res: Response) {
    const validatedData = sendOtpSchema.parse(req.body);

    const result = await authService.sendRegistrationOtp(
      validatedData.mobile,
    );

    return sendResponse(res, {
      message: "OTP request processed successfully",
      data: result,
    });
  },

  // VERIFY OTP
  async verifyOtp(req: Request, res: Response) {
    const validatedData = verifyOtpSchema.parse(req.body);

    const result = await authService.verifyRegistrationOtp(
      validatedData,
    );

    return sendResponse(res, {
      message: "Mobile number verified successfully",
      data: result,
    });
  },

  // LOGIN
  async login(req: Request, res: Response) {
    const validatedData = loginSchema.parse(req.body);

    const result = await authService.login(validatedData, {
      userAgent: req.get("user-agent") ?? undefined,
      ipAddress: req.ip,
    });

    res.cookie(
      "refreshToken",
      result.refreshToken,
      refreshCookieOptions,
    );

    return sendResponse(res, {
      message: "Login successful",
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    });
  },

  // REFRESH TOKEN
  async refresh(req: Request, res: Response) {
    const refreshToken = req.cookies?.refreshToken as
      | string
      | undefined;

    if (!refreshToken) {
      throw new ApiError(401, "Refresh token is missing");
    }

    const result = await authService.refresh(refreshToken);

    res.cookie(
      "refreshToken",
      result.refreshToken,
      refreshCookieOptions,
    );

    return sendResponse(res, {
      message: "Token refreshed successfully",
      data: {
        accessToken: result.accessToken,
      },
    });
  },

  // LOGOUT
  async logout(req: Request, res: Response) {
    const refreshToken = req.cookies?.refreshToken as
      | string
      | undefined;

    const result = await authService.logout(refreshToken);

    res.clearCookie(
      "refreshToken",
      refreshCookieBaseOptions,
    );

    return sendResponse(res, {
      message: result.message,
    });
  },

  // CURRENT USER
  async me(req: Request, res: Response) {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const result = await authService.getMe(req.user.id);

    return sendResponse(res, {
      message: "User profile fetched successfully",
      data: result,
    });
  },
};
