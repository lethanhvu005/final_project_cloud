import { ZodError } from "zod";

export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof ZodError)
    return res.status(400).json({
      success: false,
      message: "Invalid input.",
      errors: error.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      })),
    });
  if (error.code === "23505")
    return res
      .status(409)
      .json({
        success: false,
        message: "This ISBN or email address is already in use.",
      });
  if (error.code === "23503")
    return res.status(409).json({
      success: false,
      message:
        "The related record is missing or the record has a loan history and cannot be deleted.",
    });
  if (["23514", "22003", "22007", "22008"].includes(error.code))
    return res.status(400).json({
      success: false,
      message: "Check the quantities and dates.",
    });
  if (error.type === "entity.parse.failed")
    return res.status(400).json({ success: false, message: "Invalid JSON." });
  if (error.type === "entity.too.large")
    return res
      .status(413)
      .json({ success: false, message: "The request is too large." });
  if (error instanceof AppError)
    return res
      .status(error.status)
      .json({ success: false, message: error.message });
  console.error("API error:", error.code || error.name);
  res.status(500).json({
    success: false,
    message: "Could not process the request. Please try again later.",
  });
}
