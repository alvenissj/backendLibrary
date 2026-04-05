import { createLogger, format, transports } from "winston";
const { combine, timestamp, printf, colorize, errors } = format;

const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} ${level}: ${stack || message}`;
});

export const logger = createLogger({
  level: process.env.NODE_ENV === "production" ? "warn" : "debug",
  format: combine(
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    errors({ stack: true }),
    format.json(),
  ),
  transports: [
    new transports.Console({
      format: combine(
        colorize({
          colors: {
            error: "red bold",
            warn: "yellow",
            info: "cyan",
            debug: "white",
          },
        }),
        logFormat, // Recibes el objeto info completo y retornas el string final
      ),
    }),
    new transports.File({ filename: "logs/error.log", level: "error" }),
    new transports.File({ filename: "logs/combined.log" }),
  ],
});
