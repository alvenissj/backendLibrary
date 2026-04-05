import { body, param } from "express-validator";
import { getDB } from "../../config/db.js";
import { ObjectId } from "mongodb";

// REGLAS PARA EL GET /:id
export const getIdUserRules = [
  param("id")
    .exists()
    .custom((value) => ObjectId.isValid(value))
    .withMessage("Invalid ID format"),
];

// CREATE
export const createUserRules = [
  //  NAME
  body("name")
    .exists({ checkFalsy: true })
    .withMessage("Name is required")
    .isString()
    .withMessage("Name must be a string")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be 2-100 characters")
    .matches(/^[a-zA-ZÀ-ÿ\s]+$/)
    .withMessage("Name can only contain letters and spaces"),

  //  EMAIL
  body("email")
    .exists({ checkFalsy: true })
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format")
    .normalizeEmail(),

  //  PASSWORD
  body("password")
    .exists({ checkFalsy: true })
    .withMessage("Password is required")
    .isString()
    .withMessage("Password must be a string")
    .isLength({ min: 8, max: 64 })
    .withMessage("Password must be 8-64 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .matches(/[\W_]/)
    .withMessage("Password must contain at least one special character"),

  //  ROLE
  body("role")
    .exists()
    .withMessage("Role is required")
    .isString()
    .withMessage("Role must be a string")
    .custom(async (role) => {
      const exists = await getDB().collection("roles").findOne({ name: role });

      if (!exists) throw new Error("Role does not exist");
    }),
];

// PUT
export const putUserRules = [
  //  ID (obligatorio en PUT)
  param("id")
    .custom((value) => ObjectId.isValid(value))
    .withMessage("Invalid ID format"),

  //  NAME
  body("name")
    .exists({ checkFalsy: true })
    .withMessage("Name is required")
    .isString()
    .withMessage("Name must be a string")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be 2-100 characters")
    .matches(/^[a-zA-ZÀ-ÿ\s]+$/)
    .withMessage("Name can only contain letters and spaces"),

  //  EMAIL (VALIDACIÓN CORRECTA PARA PUT)
  body("email")
    .exists({ checkFalsy: true })
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format")
    .normalizeEmail()
    .custom(async (email, { req }) => {
      const usersCollection = getDB().collection("users");

      const existingUser = await usersCollection.findOne(
        { email },
        { projection: { _id: 1 } },
      );

      //  CLAVE: Validamos que el email únicamente actualice cuando pertenece al mismo id del "user" si se intenta
      // usar el mismo correo en otro id del usuario va arrojar un error
      if (existingUser && existingUser._id.toString() !== req.params.id) {
        throw new Error("Email already in use");
      }

      return true;
    }),

  // PASSWORD
  body("password")
    .exists({ checkFalsy: true })
    .withMessage("Password is required")
    .isString()
    .withMessage("Password must be a string")
    .isLength({ min: 8, max: 64 })
    .withMessage("Password must be 8-64 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .matches(/[\W_]/)
    .withMessage("Password must contain at least one special character"),

  // ROLE
  body("role")
    .exists()
    .withMessage("Role is required")
    .isString()
    .custom(async (role) => {
      const exists = await getDB()
        .collection("roles")
        .findOne({ name: role }, { projection: { _id: 1 } });

      if (!exists) {
        throw new Error("Role does not exist");
      }

      return true;
    }),
];

// PATCH
export const patchUserRules = [
  //  ID (desde params)
  param("id")
    .custom((value) => ObjectId.isValid(value))
    .withMessage("Invalid ID format"),

  //  NAME
  body("name").optional().isString().trim().isLength({ min: 2, max: 100 }),

  //  EMAIL
  body("email")
    .optional()
    .isEmail()
    .withMessage("Invalid email format")
    .normalizeEmail()
    .custom(async (email, { req }) => {
      const usersCollection = getDB().collection("users");

      const existingUser = await usersCollection.findOne(
        { email },
        { projection: { _id: 1 } },
      );

      //  CLAVE: Validamos que el email únicamente actualice cuando pertenece al mismo id del "user" si se intenta
      // usar el mismo correo en otro id del usuario va arrojar un error
      if (existingUser && existingUser._id.toString() !== req.params.id) {
        throw new Error("Email already in use");
      }

      return true;
    }),

  //  PASSWORD
  body("password")
    .optional()
    .isString()
    .withMessage("Password must be a string")
    .isLength({ min: 8, max: 64 })
    .withMessage("Password must be 8-64 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .matches(/[\W_]/)
    .withMessage("Password must contain at least one special character"),

  //  ROLE (solo admin)
  body("role")
    .optional()
    .custom((role, { req }) => {
      // console.log("Observando desde rules role: ", role);
      // console.log("Observando desde rules el req.user?.role: ", req.user?.role);
      if (req.user?.role !== "admin") {
        throw new Error("Not authorized to change role");
      }
      return true;
    }),

  //  BODY NO VACÍO
  body().custom((_, { req }) => {
    if (Object.keys(req.body).length === 0) {
      throw new Error("At least one field must be provided");
    }
    return true;
  }),
];

// REGLAS PARA EL DELETE
export const deleteUserRules = [
  param("id")
    .exists()
    .custom((value) => ObjectId.isValid(value))
    .withMessage("Invalid ID format"),
];
