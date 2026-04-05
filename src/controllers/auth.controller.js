import { logger } from "../config/logger.js";

import {
  loginService,
  refreshTokenService,
  logoutService,
  logoutAllService,
} from "../services/auth.service.js";

import { authModel } from "../models/index.js";
import { AppError } from "../utils/AppError.js";

const COOKIE_NAME = process.env.REFRESH_TOKEN_COOKIE_NAME ?? "rt";

// Opciones de la cookie
// HttpOnly: JavaScript del cliente NO puede leerla → protección contra XSS
// Secure: solo se envía por HTTPS en producción
// SameSite: "strict" evita CSRF en la mayoría de escenarios
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días en milisegundos
  path: "/api/v1/auth", // la cookie solo se envía a rutas /auth → principio de mínimo privilegio
};

// LOGIN
export async function loginPostController(req, res, next) {
  try {
    const { email, password } = req.body;
    const userAgent = req.headers["user-agent"];
    // console.log("Observando desde el login 'userAgent': ", userAgent);
    const ip = req.ip;

    const { accessToken, refreshToken, user } = await loginService({
      email,
      password,
      userAgent,
      ip,
    });

    res.cookie(COOKIE_NAME, refreshToken, cookieOptions);
    res.status(200).json({
      success: true,
      message: "Login successfully",
      data: {
        accessToken,
        user,
      },
    });
  } catch (err) {
    next(err);
  }
}

// REFRESH
export async function refreshTokenController(req, res, next) {
  try {
    const refreshToken = req.cookies[COOKIE_NAME];
    // console.log("Observando desde el refreshTokenController: ", refreshToken);
    const { accessToken, refreshToken: newRefreshToken } =
      await refreshTokenService({
        refreshToken,
        userAgent: req.headers["user-agent"],
        ip: req.ip,
      });

    // console.log(
    //   "Observando desde el refreshController, newRefreshToken: ",
    //   newRefreshToken,
    // );
    // Reemplazar la cookie con el nuevo refresh token
    res.cookie(COOKIE_NAME, newRefreshToken, cookieOptions);

    res.status(200).json({
      success: true,
      data: { accessToken },
    });
  } catch (err) {
    next(err);
  }
}

// LOGOUT
export async function logoutController(req, res, next) {
  try {
    const refreshToken = req.cookies[COOKIE_NAME];
    await logoutService({ refreshToken });

    // Limpiar la cookie del cliente
    res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: 0 });

    res.status(204).send(); // 204 No Content — logout no devuelve body
  } catch (err) {
    next(err);
  }
}

//  LOGOUT ALL
export async function logoutAllController(req, res, next) {
  try {
    // req.user viene del middleware verifyToken
    await logoutAllService({ userId: req.user.id });

    res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: 0 });

    res.status(200).json({
      success: true,
      message: "All sessions closed",
    });
  } catch (err) {
    next(err);
  }
}

//  ME (perfil autenticado)
export async function meController(req, res, next) {
  try {
    // req.user.id viene del payload del JWT — ya verificado por verifyToken
    const user = await authModel.getUserByIdModel(req.user.id);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (err) {
    next(err);
  }
}

// Devuelve todas las sesiones activas del usuario autenticado
export async function getActiveSessionsController(req, res, next) {
  try {
    const sessions = await authModel.getActiveSessionsModel(req.user.id);
    res.json({ success: true, data: { sessions } });
  } catch (err) {
    next(err);
  }
}

// Revoca una sesión específica por su id
export async function revokeSessionController(req, res, next) {
  try {
    const sessionId = req.params.id;
    const userId = req.user.id;

    const revoked = await authModel.revokeSessionByIdModel(sessionId, userId);

    if (!revoked) {
      //warn — el sistema respondió correctamente, solo no encontró la sesión
      logger.warn("Attempt to revoke non-existent session", {
        sessionId,
        userId,
        ip: req.ip,
        userAgent: req.headers["user-agent"],
      });
      throw new AppError("Session not found", 404);
    }

    // info — evento de seguridad normal, vale la pena registrarlo
    logger.info("Session revoked", {
      sessionId,
      userId,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });

    res.status(200).json({ success: true, message: "Session revoked" });
  } catch (err) {
    next(err);
  }
}
