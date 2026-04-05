import { Router } from "express";
import { loginRules } from "../services/rules/auth.rules.js";
import { authController } from "../controllers/index.js";
import validate from "../middlewares/validate.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { loginLimiter, refreshLimiter } from "../middlewares/rateLimiter.js";

const router = Router();

// POST /api/v1/auth/login ----
router.post(
  "/login",
  loginLimiter, // ← rate limiting anti fuerza bruta
  validate(loginRules), // ← reutilizamos nuestro middleware existente
  authController.loginPostController,
);

// POST /api/v1/auth/refresh
// El refresh token viene en la cookie automáticamente — no en el body
router.post("/refresh", refreshLimiter, authController.refreshTokenController);

// RUTAS PRIVADAS
// Requieren access token válido en el header Authorization: Bearer <token>

// POST /api/v1/auth/logout
router.post(
  "/logout",
  verifyToken, // ← reutilizamos nuestro middleware existente
  authController.logoutController,
);

// POST /api/v1/auth/logout-all
router.post("/logout-all", verifyToken, authController.logoutAllController);

// GET /api/v1/auth/me
router.get("/me", verifyToken, authController.meController);

// GET /api/v1/auth/sessions
router.get(
  "/sessions",
  verifyToken,
  authController.getActiveSessionsController,
);

// DELETE /api/v1/auth/sessions/:id  → revocar una sesión específica
router.delete(
  "/sessions/:id",
  verifyToken,
  authController.revokeSessionController,
);

// DELETE /api/v1/auth/sessions → revocar todas (ya tienes logoutAll, pero semánticamente aquí también aplica)
router.delete("/sessions", verifyToken, authController.logoutAllController);

export default router;
