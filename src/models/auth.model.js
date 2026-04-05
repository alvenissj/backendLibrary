import { getDB } from "../config/db.js";
// import { hashRefreshToken } from "../services/jwt.service.js";
import { ObjectId } from "mongodb";

const USERS_COLLECTION = "users";
const TOKEN_COLLECTION = "refresh_tokens";

const userCol = () => getDB().collection(USERS_COLLECTION);
const tokensCol = () => getDB().collection(TOKEN_COLLECTION);

// OBTENER EL EMAIL PARA LOGIN
export async function getUserByEmailModel(email) {
  return await userCol().findOne({ email });
}

// OBTERNER USUARIO CON id 
export async function getUserByIdModel(id) {
  return await userCol().findOne(
    { _id: new ObjectId(id) },
    { projection: { passwordHash: 0 } },
  );
}

export async function saveRefreshTokenModel({
  userId,
  tokenHash,
  userAgent,
  ip,
}) {

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 días

  await tokensCol().insertOne({
    userId, // para saber a qué usuario pertenece
    tokenHash, // hash SHA-256 del token opaco
    userAgent, // para mostrar "sesiones activas" en el futuro
    ip, // auditoría
    createdAt: Date.now(),
    expiresAt: expiresAt, // TTL — MongoDB puede borrar automáticamente si configuras el índice
    used: false, // // para detección de reuso (refresh token rotation)
  });
}

export async function findRefreshTokenModel(tokenHash) {
  return await tokensCol().findOne({
    tokenHash,
    used: false,
    expiresAt: { $gt: new Date() },
  });
}

export async function revokeRefreshTokenModel(tokenHash) {
  await tokensCol().updateOne(
    { tokenHash },
    { $set: { used: true, revokedAt: new Date() } },
  );
}

export async function revokeAllUserTokensModel(userId) {
  await tokensCol().updateMany(
    { userId, used: false },
    { $set: { used: true, revokedAt: new Date() } },
  );
}

// OBTENEMOS LAS SESIONES DEL USUARIO
export async function getActiveSessionsModel(userId) {
  return await tokensCol()
    .find(
      { userId, used: false, expiresAt: { $gt: new Date() } },
      { projection: { tokenHash: 0 } }, // nunca exponer el hash
    )
    .toArray();
}


export async function revokeSessionByIdModel(sessionId, userId) {
  const result = await tokensCol().updateOne(
    {
      _id: new ObjectId(sessionId),
      userId,
      used: false,
    },
    { $set: { used: true, revokedAt: new Date() } },
  );

  return result.modifiedCount === 1;
}

