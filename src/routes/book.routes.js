import { Router } from "express";
import { bookController } from "../controllers/index.js";
import validate from "../middlewares/validate.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import { RESOURCES } from "../config/permissions.js";
import { validateAllowedFields } from "../middlewares/validateAllowedFields.js";
import {
  getIdBookRules,
  createBookRules,
  updateBookPutRules,
  updateBookPatchRules,
  deleteBookRules,
} from "../services/rules/book.rules.js";

const router = Router();

// GET/ALL --> BOOK
router.get(
  "/",
  verifyToken,
  authorizeRoles(RESOURCES.BOOKS, "read"), // su rol tiene permiso para este recurso?
  validateAllowedFields("books", "query"),
  bookController.getAllBooksController,
);
// GET/:id ---> BOOK
router.get(
  "/:id",
  verifyToken,
  authorizeRoles(RESOURCES.BOOKS, "read"),
  validate(getIdBookRules),
  bookController.getOneBookByIdController,
);

// — editor o admin
// CREATED --> BOOK
router.post(
  "/",
  verifyToken,
  authorizeRoles(RESOURCES.BOOKS, "create"),
  validateAllowedFields("books", "body"),
  validate(createBookRules),
  bookController.createBookController,
);

// UPDATE --> TODO
router.put(
  "/:id",
  verifyToken,
  authorizeRoles(RESOURCES.BOOKS, "update"),
  validateAllowedFields("books", "body"),
  validate(updateBookPutRules),
  bookController.updateBookControllerPut,
);

// UPDATE PARCIALMENTE
router.patch(
  "/:id",
  verifyToken,
  authorizeRoles(RESOURCES.BOOKS, "update"),
  validateAllowedFields("books", "body"),
  validate(updateBookPatchRules),
  bookController.updateBookControllerPatch,
);

// DELETE --> /:id
router.delete(
  "/:id",
  verifyToken,
  authorizeRoles(RESOURCES.BOOKS, "delete"),
  validate(deleteBookRules),
  bookController.deleteBookController,
);

export default router;
