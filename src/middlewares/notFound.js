import { AppError } from "../utils/AppError.js";

const notFound = (req, res, next) => {
  const error = new AppError(`Route not found: ${req.method} ${req.url}`, 404);
  //  propiedad personalizada que el errorHandler leerá para determinar qué status HTTP enviar.

  // delega la respuesta al errorHandler
  next(error);

  // Un solo lugar en toda la aplicación es responsable de formatear y enviar respuestas de error.
};

export default notFound;
