import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { verifyAccessToken } from "../utils/jwt";
import { ApiError } from "../utils/api-error";

export interface AuthenticatedUser {
  id: string;
  role: string;
  sessionId?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      throw new ApiError(401, "Authentication required");
    }

    const token = authorization.slice(7);

    if (!token) {
      throw new ApiError(401, "Access token is missing");
    }

    const decoded = verifyAccessToken(token);

    if (!decoded.sub || !decoded.role) {
      throw new ApiError(401, "Invalid access token");
    }

    req.user = {
      id: decoded.sub,
      role: decoded.role,
    };

    next();
  } catch (error) {
    next(
      error instanceof ApiError
        ? error
        : new ApiError(401, "Invalid or expired access token"),
    );
  }
};