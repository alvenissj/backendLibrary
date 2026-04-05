import { allowedFields } from "../config/allowedFields.js";
import { AppError } from "../utils/AppError.js";

// Función que se usa en la ruta únicamente en los endpoints: GET, POST, PUT, PATCH... --> No se usa en GET/:id o DELETEX()
export const validateAllowedFields = (resource, source = "body") => {
  // resource: collection de la db, es decir, authors, users, books
  // source: ya sea body o query
  return (req, res, next) => {
    const data = req[source] || {};
    // console.log("Observando desde validate: ", data);
    // query --> {page: '1', limit: '10',sort: 'email',order: 'desc'}
    // body -->  {name: 'Probando....', nationality: 'venezolano', birthYear: 2025, bio: 'Intelectual Venezolano'
    // console.log(
    //   "Observando desde el validateAllowedFields: ",
    //   req[source].password,
    //   // puedo ver el password que me envían desde el request y creo que eso es un grave problema de seguridad y no sé cómo podría mejorar este problema
    // );
    // Validación básica de seguridad
    if (typeof data !== "object" || Array.isArray(data)) {
      throw new AppError(`Invalid ${source} format`, 400);
    }

    const allowed = allowedFields[resource]?.[source];

    // Validar que el recurso exista
    if (!allowed) {
      throw new AppError(
        `Allowed fields not configured for ${resource}.${source}`,
        500,
      );
    }

    const receivedFields = Object.keys(data);
    // console.log(
    //   "Observando el array desde validateAllowedFields",
    //   receivedFields,
    // );

    const invalidFields = receivedFields.filter(
      (field) => !allowed.includes(field),
    );

    if (invalidFields.length > 0) {
      throw new AppError(
        `Invalid ${source} fields: ${invalidFields.join(", ")}`,
        400,
      );
    }

    next();
  };
};
