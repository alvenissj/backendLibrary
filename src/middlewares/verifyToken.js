import { verifyTokenService } from "../services/jwt.service.js";
import { AppError } from "../utils/AppError.js";

// MIDDLEWARE QUE RECIBE EL req.headers Y VALIDA O DECODIFICA EL TOKEN
export async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("No token provided", 401));
  }

  const token = authHeader.split(" ")[1];

  // console.log("Observando token desde verifyToken: ", token);

  try {
    const decoded = verifyTokenService(token);
    // console.log("Observando desde el verifyToken: ", decoded);
    // decoded = { id: "string", email, role, iat, exp };
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return next(new AppError("Token expired", 401));
    }
    return next(new AppError("Invalid token", 401));
  }
}
