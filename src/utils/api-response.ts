import type { Response } from "express";

interface ApiResponseOptions<T> {
  statusCode?: number;
  message?: string;
  data?: T;
}

export const sendResponse = <T>(
  res: Response,
  options: ApiResponseOptions<T>,
) => {
  const {
    statusCode = 200,
    message = "Success",
    data,
  } = options;

  return res.status(statusCode).json({
    success: true,
    message,
    ...(data !== undefined ? { data } : {}),
  });
};