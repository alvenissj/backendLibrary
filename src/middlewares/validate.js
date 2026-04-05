import { validationResult } from "express-validator";

const validate = (validations) => {
  return async (req, res, next) => {
    for (const validation of validations) {
      await validation.run(req);
    }
    const result = validationResult(req);
    if (result.isEmpty()) return next();

    const error = new Error("Validation failed");
    error.isValidationError = true;
    error.errors = result.array().map((e) => ({
      field: e.path,
      message: e.msg,
      value: e.value,
    }));
    next(error);
  };
};

export default validate;
