// middlewares/authorizeRoles.js
import { ACL } from "../config/permissions.js";
import { AppError } from "../utils/AppError.js";

// Quién puede usar la ruta, se define aquí
// Uso en rutas: authorizeRoles(RESOURCES.BOOKS, "create")
export function authorizeRoles(resource, action) {
  return (req, res, next) => {
    if (!req.user) {
      throw new AppError("Not authenticated.", 401);
    }

    const allowedRoles = ACL[resource]?.[action] ?? [];

    // console.log("Observando desde el authorizeRoles: ", req.user.role);

    // console.log("Observando desde authorizeRoles: ", allowedRoles);

    // Array vacío en ACL significa ruta pública — no debería llegar aquí con verifyToken
    // pero lo cubrimos por seguridad
    if (allowedRoles.length === 0) {
      return next();
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError("Forbidden. Insufficient permissions.", 403);
    }

    next();
  };
}
