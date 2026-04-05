import { logger } from "../config/logger.js";
import { comparePassword } from "../services/bcrypt.service.js";
import { authModel } from "../models/index.js";
import {
  generateToken,
  generateRefreshToken,
  hashRefreshToken,
} from "./jwt.service.js";

import { AppError } from "../utils/AppError.js";

export async function loginService({ email, password, userAgent, ip }) {
  // Buscar user por email
  const user = await authModel.getUserByEmailModel(email);
  // console.log("Observando desde auth.service: ", user);
  if (!user) {
    logger.warn("Login failed - user not found", { email, ip, userAgent });
    throw new AppError("Invalid Credentials", 401);
  }

  // verficar contraseña
  const isMatch = await comparePassword(password, user.passwordHash);
  if (!isMatch) {
    logger.warn("Login failed - wrong password", {
      userId: user._id,
      ip,
      userAgent,
    });
    throw new AppError("Invalid Credentials", 401);
  }

  // Generar TOKEN con payload mínimo
  const payload = {
    id: user._id.toString(), // MongoDB usa _id, lo convertimos a string
    email: user.email,
    role: user.role,
  };

  // Generar tokens
  const accessToken = generateToken(payload);
  const refreshToken = generateRefreshToken(); // token opaco
  const refreshTokenHash = hashRefreshToken(refreshToken);

  // Persistir el refresh token (hasheado)
  await authModel.saveRefreshTokenModel({
    userId: user._id.toString(),
    tokenHash: refreshTokenHash,
    userAgent: userAgent ?? "unknown",
    ip: ip ?? "unknown",
  });

  // Devolver token y datos públicos del usuario (sin password) DESESTRUCTURANDO el user
  const { passwordHash: _, ...publicUser } = user;

  return { accessToken, refreshToken, user: publicUser };
}

// REFRESH
export async function refreshTokenService({ refreshToken, userAgent, ip }) {
  if (!refreshToken) {
    throw new AppError("Refresh token required", 401);
  }

  const tokenHash = hashRefreshToken(refreshToken);

  // Buscar en BD
  const storedToken = await authModel.findRefreshTokenModel(tokenHash);
  console.log("Observando desde el refreshTokenService: ", storedToken);

  if (!storedToken) {
    // Token no encontrado o ya usado → posible robo de token
    // Acción defensiva: revocar TODOS los tokens del usuario si podemos identificarlo
    // (en este caso no tenemos el userId, así que solo rechazamos)
    logger.warn("Refresh token not found - possible token theft", {
      tokenHashPrefix: tokenHash.slice(0, 8), // nunca loguees el token completo
      ip,
      userAgent,
    });
    throw new AppError("Invalid or expired refresh token", 401);
  }

  // Marcar el token actual como usado (refresh token rotation)
  // El token viejo ya no sirve — si alguien lo roba y lo intenta usar, será rechazado
  await authModel.revokeRefreshTokenModel(tokenHash);

  // Obtener el usuario actualizado (por si cambió el rol, etc.)
  const user = await authModel.getUserByIdModel(storedToken.userId);
  if (!user) {
    throw new AppError("User not found", 401);
  }

  // Emitir nuevo par de tokens
  const payload = {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
  };

  const newAccessToken = generateToken(payload);
  const newRefreshToken = generateRefreshToken();
  const newRefreshTokenHash = hashRefreshToken(newRefreshToken);

  await authModel.saveRefreshTokenModel({
    userId: user._id.toString(),
    tokenHash: newRefreshTokenHash,
    userAgent: userAgent ?? "unknown",
    ip: ip ?? "unknown",
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
}

//  LOGOUT
export async function logoutService({ refreshToken }) {
  if (!refreshToken) {
    // Si no hay token, consideramos que ya está deslogueado — idempotente
    return;
  }

  const tokenHash = hashRefreshToken(refreshToken);
  await authModel.revokeRefreshTokenModel(tokenHash);
}

//  LOGOUT DE TODAS LAS SESIONES DEL USUARIO
export async function logoutAllService({ userId }) {
  await authModel.revokeAllUserTokensModel(userId);
}
