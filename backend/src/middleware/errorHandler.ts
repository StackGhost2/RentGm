import type { ErrorRequestHandler } from "express";
import { AppError } from "../shared/AppError.js";

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: { message: error.message },
    });
    return;
  }

  console.error(error);
  response.status(500).json({
    error: { message: "An unexpected error occurred." },
  });
};
