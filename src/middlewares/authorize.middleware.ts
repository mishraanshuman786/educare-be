import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { ApiError } from "../utils/api-error";

export const authorize = (...allowedRoles: string[]) => {
  return (
    req: Request,
    _res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, "You are not authorized to access this resource"),
      );
    }

    next();
  };
};