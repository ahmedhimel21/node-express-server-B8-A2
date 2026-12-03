import AppError from "./AppError";
import type { IError } from "./validateUser";

export const validateEvent = (body: any, isUpdate = false) => {
  const keys = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  const errors: IError[] = [];

  for (const key of keys) {
    const value = body[key];

    // Skip fields that are not provided during an update
    if (isUpdate && value === undefined) continue;

    if (
      ["title", "description", "category", "location"].includes(key) &&
      (typeof value !== "string" || !value.trim())
    ) {
      errors.push({ field: key, message: "Must be a non-empty string" });
    }

    if (
      key === "date" &&
      (typeof value !== "string" || Number.isNaN(Date.parse(value)))
    ) {
      errors.push({ field: key, message: "Must be a valid date" });
    }

    if (
      key === "total_seats" &&
      (typeof value !== "number" || !Number.isInteger(value) || value <= 0)
    ) {
      errors.push({ field: key, message: "Must be an integer greater than 0" });
    }

    if (
      key === "price" &&
      (typeof value !== "number" || !Number.isFinite(value) || value < 0)
    ) {
      errors.push({
        field: key,
        message: "Must be a number greater than or equal to 0",
      });
    }
  }

  return errors;
};

export const validateUpdateInfo = (payload: any) => {
  if (
    !payload ||
    typeof payload !== "object" ||
    Array.isArray(payload) ||
    Object.keys(payload).length === 0
  ) {
    throw new AppError(400, "Request body cannot be empty");
  }

  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  const invalidFields = Object.keys(payload).filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    throw new AppError(400, "Invalid fields provided");
  }
};
