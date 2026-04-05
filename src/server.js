import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB, closeDB } from "./config/db.js";
import { logger } from "./config/logger.js";

(async () => {
  try {
    await connectDB();

    const host = env.nodeEnv === "production" ? "0.0.0.0" : "127.0.0.1";
    const server = app.listen(env.port, host, () => {
      logger.info(`[server] Running at http://localhost:${env.port}`);
      logger.info(`[server] Environment: ${env.nodeEnv}`);
    });

    let isShuttingDown = false;
    async function shutdown(signal) {
      if (isShuttingDown) return; // Evita ejecutar shutdown múltiples veces
      isShuttingDown = true;

      logger.warn(`[server] Received ${signal}. Shutting down gracefully...`);

      // Deja de aceptar nuevas conexiones
      server.close(async (err) => {
        if (err) {
          logger.error("[server] Error closing HTTP server:", err.message);
          process.exit(1);
        }

        await closeDB();
        logger.info("[server] Shutdown complete.");
        process.exit(0);
      });

      setTimeout(() => {
        logger.error("[server] Forced exit after timeout.");
        process.exit(1);
      }, 5_000).unref(); // Permite que Node termine si no hay más eventos pendientes
    }

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));

    process.on("uncaughtException", (err) => {
      logger.error("[server] Uncaught exception:", err);
      shutdown("uncaughtException");
    });

    process.on("unhandledRejection", (reason) => {
      logger.error("[server] Unhandled rejection:", reason);
      shutdown("unhandledRejection");
    });
  } catch (err) {
    logger.error("[server] Failed to start:", err.message);
    process.exit(1);
  }
})();
