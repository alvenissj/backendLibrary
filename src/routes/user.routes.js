import { Router } from "express";
import { userController } from "../controllers/index.js";
import { isSelfOrAdmin } from "../middlewares/isSelfOrAdmin.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import validate from "../middlewares/validate.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { validateAllowedFields } from "../middlewares/validateAllowedFields.js";
import { RESOURCES } from "../config/permissions.js";
import {
  getIdUserRules,
  createUserRules,
  putUserRules,
  patchUserRules,
  deleteUserRules,
} from "../services/rules/user.rules.js";

const router = Router();

// GET/ALL
router.get(
  "/",
  verifyToken,
  authorizeRoles(RESOURCES.USERS, "read"),
  validateAllowedFields("users", "query"),
  userController.getAllUserController,
);

// GET/:id --> USERS
router.get(
  "/:id",
  verifyToken, // cualquier autenticado puede ver perfiles (red social, por ejemplo)
  validate(getIdUserRules),
  userController.getOneUserController,
);

// CREATED USERS ---> Ruta Pública
router.post(
  "/",
  validate(createUserRules),
  userController.createUserController,
);

// UPDATE --> PUT---> USER
router.put(
  "/:id",
  verifyToken,
  authorizeRoles(RESOURCES.USERS, "update"), // // su rol tiene permiso para este recurso?
  isSelfOrAdmin,
  validateAllowedFields("users", "body"),
  validate(putUserRules),
  userController.updatedUserControlerPut,
);

// UPDATE --> PATCH --> USER
router.patch(
  "/:id",
  verifyToken,
  authorizeRoles(RESOURCES.USERS, "update"),
  isSelfOrAdmin,
  validateAllowedFields("users", "body"),
  validate(patchUserRules),
  userController.updatedUserControllerPatch,
);

// DELETE --> USER
router.delete(
  "/:id",
  verifyToken,
  authorizeRoles(RESOURCES.USERS, "delete"),
  isSelfOrAdmin,
  validate(deleteUserRules),
  userController.deleteUserController,
);

export default router;
