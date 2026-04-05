import { MongoClient } from "mongodb";
import { env } from "./env.js";
import { logger } from "../config/logger.js";
import { AppError } from "../utils/AppError.js";

let client;
let db;

export async function connectDB() {
  try {
    // Creamos una instancia de MongoDB
    client = new MongoClient(env.mongoUri);
    // esperamos la promesa y ejecutamos el método connect()
    await client.connect();
    // Asignamos en la variable db el nombre de la base de datos sacado de la variable de entorno
    db = client.db(env.dbName);

    logger.info(`[db] Connected to MongoDB - database: "${env.dbName}"`);

    await createIndexes();
    await seedRoles();
  } catch (err) {
    logger.error("[db] Connection error:", err);
    process.exit(1);
  }
}

export function getDB() {
  if (!db) {
    throw new AppError(
      "[db] Database not initialized. Call connectDB() first.",
    );
  }
  return db;
}

export async function closeDB() {
  if (client) {
    await client.close();
    logger.info("[db] Connection closed.");
  }
}

// ASIGNA ROLES DISPONIBLES EN EL BACKEND
async function seedRoles() {
  const rolesCollection = getDB().collection("roles");
  const roles = ["user", "admin", "editor"];
  for (const role of roles) {
    await rolesCollection.updateOne(
      { name: role },
      { $setOnInsert: { name: role } },
      { upsert: true },
    );
  }
  logger.info("[db] Roles ensured.");
}

async function createIndexes() {
  await db
    .collection("authors")
    .createIndex({ name: 1, nationality: 1 }, { unique: true });
  await db.collection("books").createIndex({ isbn: 1 }, { unique: true });
  await db.collection("books").createIndex({ authorId: 1, year: -1 });
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  logger.info("[db] Indexes verified.");

  // refresh token
  await db
    .collection("refresh_tokens")
    .createIndex({ tokenHash: 1 }, { unique: true });
  await db.collection("refresh_tokens").createIndex({ userId: 1 });
  await db.collection("refresh_tokens").createIndex(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }, // TTL index — MongoDB borra documentos expirados automáticamente
  );
}
