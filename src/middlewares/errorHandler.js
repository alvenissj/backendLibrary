import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

export const errorHandler = (err, req, res, next) => {
  // Errores de JWT que se escapan sin ser envueltos en AppError
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
  if (err.name === "TokenExpiredError") {
    return res.status(401).json({ success: false, message: "Token expired" });
  }

  const statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  logger.error({
    method: req.method,
    url: req.originalUrl,
    status: statusCode,
    message: err.message,
    stack: err.stack,
  });

  //  Mongo duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {}).join(", ");
    const value = Object.values(err.keyValue || {}).join(", ");

    return res.status(409).json({
      success: false,
      message: `Duplicate value '${value}' for field '${field}'`,
    });
  }

  //  ObjectId inválido
  if (err.name === "BSONError" || err.name === "BSONTypeError") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID format",
    });
  }

  if (!err.isOperational) {
    message = "Something went wrong";
  }

  //  Validaciones
  if (err.isValidationError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.errors,
    });
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(env.isDev && { stack: err.stack }),
  });
};
