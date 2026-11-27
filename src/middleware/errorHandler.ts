
import type {
  ErrorRequestHandler,
  RequestHandler,
} from "express";
import { ZodError } from "zod";

import { env } from "../config/env";
import { ApiError } from "../utils/api-error";

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  _req,
  res,
  next,
) => {
  // If response headers have already been sent,
  // delegate to Express's default error handler.
  if (res.headersSent) {
    return next(err);
  }

  // Zod validation errors
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation Failed!",
      errors: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  // Application errors
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors !== undefined ? { errors: err.errors } : {}),
    });
  }

  // Malformed JSON body
  if (
    err instanceof SyntaxError &&
    "status" in err &&
    err.status === 400
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body.",
    });
  }

  // Unexpected errors
  console.error("Unhandled Error:", err);

  return res.status(500).json({
    success: false,
    message: "Internal Server Error!",
    ...(env.NODE_ENV === "development" && {
      debug: err instanceof Error ? err.message : String(err),
    }),
  });
};
