import { Router } from "express";
import { authorController } from "../controllers/index.js";
import validate from "../middlewares/validate.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { isSelfOrAdmin } from "../middlewares/isSelfOrAdmin.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import { validateAllowedFields } from "../middlewares/validateAllowedFields.js";
import { RESOURCES } from "../config/permissions.js";
import {
  getIdAuthorRules,
  createAuthorRules,
  updateAuthorputRules,
  updateAuthorPatchRules,
  deleteAuthorRules,
} from "../services/rules/author.rules.js";

const router = Router();

// LOS DOS GET — público, sin token requerido
// GET ALL AUTHORS
router.get(
  "/",
  verifyToken,
  authorizeRoles(RESOURCES.AUTHORS, "read"), // su rol tiene permiso para este recurso?
  validateAllowedFields("authors", "query"),
  authorController.getAllAuthorsController,
);
// GET ONE /:id --> ID
router.get(
  "/:id",
  verifyToken,
  authorizeRoles(RESOURCES.AUTHORS, "read"),
  validate(getIdAuthorRules),
  authorController.getOneAuthorByIdController,
);

// CREA UN NUEVO AUTHOR
router.post(
  "/",
  verifyToken,
  authorizeRoles(RESOURCES.AUTHORS, "create"),
  validateAllowedFields("authors", "body"),
  validate(createAuthorRules),
  authorController.createAuthorController,
);

// ACTUALIZA UN AUTHOR (TODO EL AUTHOR)
router.put(
  "/:id",
  verifyToken,
  authorizeRoles(RESOURCES.AUTHORS, "update"),
  validateAllowedFields("authors", "body"),
  validate(updateAuthorputRules),
  authorController.updateAuthorController,
);

// ACTUALIZA UN AUTHOR (PARCIALEMENTE ALGUNOS CAMPOS)
router.patch(
  "/:id",
  verifyToken,
  authorizeRoles(RESOURCES.AUTHORS, "update"),
  validateAllowedFields("authors", "body"),
  validate(updateAuthorPatchRules),
  authorController.updateAuthorControllerPatch,
);

// ELIMINA UN AUTHOR
router.delete(
  "/:id",
  verifyToken,
  authorizeRoles(RESOURCES.AUTHORS, "delete"),
  validate(deleteAuthorRules),
  authorController.deleteAuthorControler,
);

export default router;
