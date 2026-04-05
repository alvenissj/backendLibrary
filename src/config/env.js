import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import dotenv from "dotenv";
import { logger } from "../config/logger.js";

// Me retorna la ruta completa donde se encuentra el fichero
const __filename = fileURLToPath(import.meta.url);
// Me retorna la ruta completa donde se encuentra el directorio
const __dirname = dirname(__filename);
// console.log("Observando desde el .env", __dirname);

// Carga las variables que se encuentren en el fichero .env, es decir, lee el archivo .env
// resolve() convierte la ruta en absoluta, es decir:
dotenv.config({ path: resolve(__dirname, "../../.env") });

// Variable de entornos definidas en el fichero .env clave-valor
const REQUIRED_VARS = ["MONGODB_URI", "DB_NAME", "PORT", "NODE_ENV"];

// Me retorna un array con aquellas variable de entorno que les falta algún valor o están mal
const mising = REQUIRED_VARS.filter((key) => !process.env[key]);

if (mising.length > 0) {
  logger.error(
    `[config/env] FATAL: Missing required environment variables: ${mising.join(", ")}\n` +
      `       Check your .env file against .env.example`,
  );
  process.exit(1);
}

export const env = Object.freeze({
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN,
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV,
  mongoUri: process.env.MONGODB_URI,
  dbName: process.env.DB_NAME,
  isDev: process.env.NODE_ENV === "development",
  isProd: process.env.NODE_ENV === "production",
});
