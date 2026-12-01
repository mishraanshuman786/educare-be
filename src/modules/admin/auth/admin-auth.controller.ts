import type { Request, Response } from "express";

import { env } from "../../../config/env";
import { adminAuthService } from "./admin-auth.service";
import { adminLoginSchema } from "./admin-auth.validation";

import { ApiError } from "../../../utils/api-error";
import { sendResponse } from "../../../utils/api-response";
import { durationToMilliseconds } from "../../../utils/time";

const REFRESH_COOKIE_NAME = "adminRefreshToken";

const refreshCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/v1/admin/auth",
  maxAge: durationToMilliseconds(env.REFRESH_TOKEN_EXPIRES_IN),
};

const clearRefreshCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/v1/admin/auth",
};

export const adminAuthController = {
  // ----------------------------------------
  // LOGIN
  // ----------------------------------------

  async login(req: Request, res: Response) {
    const data = adminLoginSchema.parse(req.body);

    const result = await adminAuthService.login(data, {
      userAgent: req.headers["user-agent"],
      ipAddress: req.ip!,
    });

    res.cookie(
      REFRESH_COOKIE_NAME,
      result.refreshToken,
      refreshCookieOptions,
    );

    return sendResponse(res, {
      statusCode: 200,
      message: "Admin logged in successfully",
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    });
  },

  // ----------------------------------------
  // REFRESH
  // ----------------------------------------

  async refresh(req: Request, res: Response) {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (!refreshToken) {
      throw new ApiError(401, "Refresh token is missing");
    }

    const result = await adminAuthService.refresh(refreshToken);

    res.cookie(
      REFRESH_COOKIE_NAME,
      result.refreshToken,
      refreshCookieOptions,
    );

    return sendResponse(res, {
      statusCode: 200,
      message: "Access token refreshed successfully",
      data: {
        accessToken: result.accessToken,
      },
    });
  },

  // ----------------------------------------
  // LOGOUT
  // ----------------------------------------

  async logout(req: Request, res: Response) {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    await adminAuthService.logout(refreshToken);

    res.clearCookie(
      REFRESH_COOKIE_NAME,
      clearRefreshCookieOptions,
    );

    return sendResponse(res, {
      statusCode: 200,
      message: "Admin logged out successfully",
    });
  },

  // ----------------------------------------
  // CURRENT ADMIN
  // ----------------------------------------

  async getMe(req: Request, res: Response) {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const admin = await adminAuthService.getMe(req.user.id);

    return sendResponse(res, {
      statusCode: 200,
      message: "Admin profile fetched successfully",
      data: admin,
    });
  },
};