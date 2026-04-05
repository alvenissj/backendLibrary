import { body, param } from "express-validator";
import { ObjectId } from "mongodb";

const currentYear = new Date().getFullYear();

// REGLAS PARA EL GET /:id
export const getIdBookRules = [
  param("id")
    .exists()
    .custom((value) => ObjectId.isValid(value))
    .withMessage("Invalid ID format"),
];

//  Reglas para POST (todos los campos requeridos)
export const createBookRules = [
  //  Title
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ min: 2, max: 120 })
    .withMessage("Title must be between 2 and 120 characters"),

  //  Author ID (Mongo ObjectId)
  body("authorId")
    .notEmpty()
    .withMessage("Author ID is required")
    .isMongoId()
    .withMessage("Author ID must be a valid MongoDB ObjectId"),

  //  ISBN (string, no number)
  body("isbn")
    .trim()
    .notEmpty()
    .withMessage("ISBN is required")
    .isISBN()
    .withMessage("ISBN must be valid (ISBN-10 or ISBN-13)"),

  //  Genre
  body("genre")
    .trim()
    .notEmpty()
    .withMessage("Genre is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Genre must be between 2 and 50 characters"),

  //  Year
  body("year")
    .notEmpty()
    .withMessage("Year is required")
    .custom((value) => {
      if (typeof value !== "number") {
        throw new Error("Year must be a number");
      }
      return true;
    })
    .isInt({ min: 1000, max: currentYear })
    .withMessage(`Year must be between 1000 and ${currentYear}`)
    .toInt(),

  //  Pages
  body("pages")
    .notEmpty()
    .withMessage("Pages is required")
    .isInt({ min: 1, max: 10000 })
    .withMessage("Pages must be between 1 and 10000")
    .toInt(),

  //  Available
  body("available")
    .optional()
    .isBoolean()
    .withMessage("Available must be true or false")
    .toBoolean(),
];

export const updateBookPutRules = [
  // ID
  param("id")
    .custom((value) => ObjectId.isValid(value))
    .withMessage("Invalid ID format"),
  //  Title
  body("title")
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Title must be between 2 and 120 characters"),

  //  Author ID
  body("authorId")
    .optional()
    .isMongoId()
    .withMessage("Author ID must be a valid MongoDB ObjectId"),

  //  ISBN
  body("isbn")
    .optional()
    .trim()
    .isISBN()
    .withMessage("ISBN must be valid (ISBN-10 or ISBN-13)"),

  //  Genre
  body("genre")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Genre must be between 2 and 50 characters"),

  //  Year
  body("year")
    .optional()
    .isInt({ min: 1000, max: currentYear })
    .withMessage(`Year must be between 1000 and ${currentYear}`)
    .toInt(),

  //  Pages
  body("pages")
    .optional()
    .isInt({ min: 1, max: 10000 })
    .withMessage("Pages must be between 1 and 10000")
    .toInt(),

  //  Available
  body("available")
    .optional()
    .isBoolean()
    .withMessage("Available must be true or false")
    .toBoolean(),

  //  Validar que al menos un campo venga
  body().custom((_, { req }) => {
    const allowedFields = [
      "title",
      "authorId",
      "isbn",
      "genre",
      "year",
      "pages",
      "available",
    ];

    const receivedFields = Object.keys(req.body);

    const presentFields = receivedFields.filter((field) =>
      allowedFields.includes(field),
    );

    if (presentFields.length === 0) {
      throw new Error("At least one valid field must be provided for update");
    }

    return true;
  }),
];

//  Reglas para PATCH (al menos un campo presente)
export const updateBookPatchRules = [
  // ID
  param("id")
    .custom((value) => ObjectId.isValid(value))
    .withMessage("Invalid ID format"),

  //  Title
  body("title")
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Title must be between 2 and 120 characters"),

  //  Author ID
  body("authorId")
    .optional()
    .isMongoId()
    .withMessage("Author ID must be a valid MongoDB ObjectId"),

  //  ISBN
  body("isbn")
    .optional()
    .trim()
    .isISBN()
    .withMessage("ISBN must be valid (ISBN-10 or ISBN-13)"),

  //  Genre
  body("genre")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Genre must be between 2 and 50 characters"),

  //  Year
  body("year")
    .optional()
    .isInt({ min: 1000, max: currentYear })
    .withMessage(`Year must be between 1000 and ${currentYear}`)
    .toInt(),

  //  Pages
  body("pages")
    .optional()
    .isInt({ min: 1, max: 10000 })
    .withMessage("Pages must be between 1 and 10000")
    .toInt(),

  //  Available
  body("available")
    .optional()
    .isBoolean()
    .withMessage("Available must be true or false")
    .toBoolean(),

  //  Validar que al menos un campo venga
  body().custom((_, { req }) => {
    const allowedFields = [
      "title",
      "authorId",
      "isbn",
      "genre",
      "year",
      "pages",
      "available",
    ];

    const receivedFields = Object.keys(req.body);

    const presentFields = receivedFields.filter((field) =>
      allowedFields.includes(field),
    );

    if (presentFields.length === 0) {
      throw new Error("At least one valid field must be provided for update");
    }

    return true;
  }),
];

// REGLAS PARA EL DELETE
export const deleteBookRules = [
  param("id")
    .custom((value) => ObjectId.isValid(value))
    .withMessage("Invalid ID format"),
];
