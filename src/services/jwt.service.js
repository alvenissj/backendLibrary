// Toda la lógica JWT vive aquí.
import jwt from "jsonwebtoken";
import crypto from "crypto";

const SECRET = process.env.JWT_ACCESS_SECRET;
const JWT_ACESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || "7d";

export function generateToken(payload) {
  // sign recibe TRES parámetros: payload, SECRET, {expiresIn: EXPIRES_IN}
  // llegamos aquí desde el fichero auth.service.js function: loginService
  return jwt.sign(payload, SECRET, {
    expiresIn: JWT_ACESS_EXPIRES_IN, // "15m"
    issuer: "BackendNodeJs", // quién emite el token
    audience: "myAppClient", // quién puede usarlo
  });
}

export function verifyTokenService(token) {
  const decoded = jwt.verify(token, SECRET, {
    expiresIn: JWT_ACESS_EXPIRES_IN, // "15m"
    issuer: "BackendNodeJs", // quién emite el token
    audience: "myAppClient", // quién puede usarlo
  });
  return decoded;
}

// REFRESH TOKEN
// Token opaco (random bytes) — no es un JWT.
// Se guarda hasheado en BD para poder revocarlo.
// Ser opaco evita que lleve payload que pueda filtrarse.
export function generateRefreshToken() {
  // 64 bytes random → 128 caracteres hex → suficientemente impredecible
  return crypto.randomBytes(64).toString("hex");
}

// Hashear antes de guardar en BD (igual que se hashea una contraseña)
// Si la BD se compromete, los tokens no sirven directamente...   
export function hashRefreshToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
