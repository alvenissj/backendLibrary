// middlewares/isSelfOrAdmin.js
import { ROLES } from "../config/permissions.js";
import { AppError } from "../utils/AppError.js";

// Función que valida si el usuario tiene el permiso
export function isSelfOrAdmin(req, res, next) {
  const { id } = req.params;
  // usuario obtenido desde el middleware verifyToken
  const requestingUser = req.user;
  // console.log("Observando desde isSelOrAdmin: ", requestingUser);
  const isSelf = requestingUser.id === id;
  const isAdmin = requestingUser.role === ROLES.ADMIN;

  if (!isSelf && !isAdmin) {
    throw new AppError("Forbidden. You can only modify your own account.", 403);
  }

  next();
}
