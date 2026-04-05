import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import cors from "cors";
import { env } from "./config/env.js";
import router from "./routes/index.js";
import notFound from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { requestLogger } from "./middlewares/requestLogger.js";

const app = express();

// Middlewares globales

// sin express.json() el servidor recibe el body como un stream de bytes. es decir, req.body === undefined
// Express no sabe cómo convertir esos bytes a un objeto JavaScript.
app.use(express.json({ limit: "100kb" }));
// Necesario para que req.cookies esté disponible
app.use(express.urlencoded({ extended: false }));
// habilita req.cookies
app.use(cookieParser());

// headers de seguridad HTTP
app.use(helmet());
// permite peticiones cross-origin
app.use(
  cors({
    origin: env.NODE_ENV === "production" ? env.CORS_ORIGIN : "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  }),
);

// Request Logger
app.use(requestLogger);

// Ruta Health de prueba
app.get("/api/v1/health", (req, res) => {
  res.json({
    success: true,
    uptime: process.uptime(),
    timestamp: Date.now(),
    environment: env.nodeEnv,
  });
});

// SÓLO SE USA SI HAY PROXI DELANTE (nginx, load balancer, etc.)
// app.set("trust proxy", 1);

// RUTAS PRINCIPALES DEL BACKEND (SOURCE)
app.use("/api/v1", router);

// Se ejecuta cuando ninguna ruta coincidió
app.use(notFound);
// Siempre debe ser el último middleware
app.use(errorHandler);

export default app;
