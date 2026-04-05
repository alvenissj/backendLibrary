import { body, param } from "express-validator";
import { ObjectId } from "mongodb";
import { atLeastOneField } from "../../utils/validators/common.validators.js";

const currentYear = new Date().getFullYear();

// REGLAS PARA EL GET /:id
export const getIdAuthorRules = [
  param("id")
    .exists()
    .custom((value) => ObjectId.isValid(value))
    .withMessage("Invalid ID format"),
];

// CREATE USERS
export const createAuthorRules = [
  //  Name
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 120 })
    .withMessage("Name must be between 2 and 120 characters"),

  //  Nationality
  body("nationality")
    .trim()
    .notEmpty()
    .withMessage("Nationality is required")
    .isLength({ min: 2, max: 80 })
    .withMessage("Nationality must be between 2 and 80 characters"),

  //  Birth Year
  body("birthYear")
    .notEmpty()
    .withMessage("Birth year is required")
    .isInt({ min: 1000, max: currentYear })
    .withMessage(`Birth year must be between 1000 and ${currentYear}`)
    .toInt(),

  //  Bio
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Bio must not exceed 1000 characters"),
];

export const updateAuthorputRules = [
  // ID
  param("id")
    .custom((value) => ObjectId.isValid(value))
    .withMessage("Invalid ID format"),

  //  Name
  body("name")
    .trim()
    .notEmpty()
    .isLength({ min: 2, max: 120 })
    .withMessage("Name must be between 2 and 120 characters"),

  //  Nationality
  body("nationality")
    .trim()
    .notEmpty()
    .isLength({ min: 2, max: 80 })
    .withMessage("Nationality must be between 2 and 80 characters"),

  //  Birth Year
  body("birthYear")
    .notEmpty()
    .custom((value) => {
      if (typeof value !== "number") {
        throw new Error("birthYear must be a number");
      }
      return true;
    })
    .isInt({ min: 1000, max: currentYear })
    .withMessage(`Birth year must be between 1000 and ${currentYear}`)
    .toInt(),

  //  Bio
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Bio must not exceed 1000 characters"),
];

//  Reglas para PATCH (al menos un campo presente)
export const updateAuthorPatchRules = [
  // ID
  param("id")
    .custom((value) => ObjectId.isValid(value))
    .withMessage("Invalid ID format"),

  //  Name
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Name must be between 2 and 120 characters"),

  //  Nationality
  body("nationality")
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Nationality must be between 2 and 80 characters"),

  //  Birth Year
  body("birthYear")
    .optional()
    .isInt({ min: 1000, max: currentYear })
    .withMessage(`Birth year must be between 1000 and ${currentYear}`)
    .toInt(),

  //  Bio
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Bio must not exceed 1000 characters"),

  // EVITA QUE EL CLIENTE ENVÍE: {} OBJETO VACÍO
  atLeastOneField(["name", "nationality", "birthYear", "bio"]),
];

// REGLAS PARA EL DELETE
export const deleteAuthorRules = [
  param("id")
    .custom((value) => ObjectId.isValid(value))
    .withMessage("Invalid ID format"),
];
