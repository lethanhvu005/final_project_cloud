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
      message: "Dữ liệu không hợp lệ.",
      errors: error.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      })),
    });
  if (error.code === "23505")
    return res
      .status(409)
      .json({ success: false, message: "ISBN hoặc email đã tồn tại." });
  if (error.code === "23503")
    return res.status(409).json({
      success: false,
      message:
        "Dữ liệu liên quan không tồn tại hoặc bản ghi đã có lịch sử mượn, không thể xóa.",
    });
  if (["23514", "22003", "22007", "22008"].includes(error.code))
    return res.status(400).json({
      success: false,
      message: "Dữ liệu vi phạm ràng buộc số lượng hoặc ngày tháng.",
    });
  if (error.type === "entity.parse.failed")
    return res
      .status(400)
      .json({ success: false, message: "JSON không hợp lệ." });
  if (error.type === "entity.too.large")
    return res
      .status(413)
      .json({ success: false, message: "Nội dung yêu cầu quá lớn." });
  if (error instanceof AppError)
    return res
      .status(error.status)
      .json({ success: false, message: error.message });
  console.error("API error:", error.code || error.name);
  res.status(500).json({
    success: false,
    message: "Không thể xử lý yêu cầu. Vui lòng thử lại sau.",
  });
}
