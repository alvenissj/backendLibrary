import { body } from "express-validator";

export const atLeastOneField = (allowedFields) =>
  body().custom((_, { req }) => {
    const receivedFields = Object.keys(req.body);

    const presentFields = receivedFields.filter((field) =>
      allowedFields.includes(field),
    );

    if (presentFields.length === 0) {
      throw new Error("At least one valid field must be provided");
    }

    return true;
  });
