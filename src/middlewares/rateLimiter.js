import rateLimit, { ipKeyGenerator } from "express-rate-limit";

/**
 * Rate limiter para el endpoint de login.
 * Máximo 10 intentos por IP en 15 minutos.
 * Después de exceder, el usuario espera hasta que la ventana se resetee.
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // 10 intentos por IP por ventana
  standardHeaders: true, // incluye RateLimit-* headers en la respuesta
  legacyHeaders: false,
  // Respuesta consistente con el resto de la API
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many login attempts. Please try again in 15 minutes.",
    });
  },

  // Usar la IP real si hay proxy (nginx, etc.)
  // Si usas un proxy, asegúrate de configurar app.set("trust proxy", 1) en app.js
  keyGenerator: (req) => {
    ipKeyGenerator(req);
  },
});

/**
 * Rate limiter para el endpoint de refresh token.
 * Más permisivo que login ya que es un flujo legítimo frecuente.
 */
export const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many requests. Please try again later.",
    });
  },
});
