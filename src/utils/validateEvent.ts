import type { IError } from "./validateUser";

export const validateEvent = (body: any) => {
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
    if (
      ["title", "description", "category", "location"].includes(key) &&
      (typeof value !== "string" || !value.trim())
    )
      errors.push({ field: key, message: "Must be a non-empty string" });
    if (
      key === "date" &&
      (typeof value !== "string" || Number.isNaN(Date.parse(value)))
    )
      errors.push({ field: key, message: "Must be a valid date" });
    if (
      key === "total_seats" &&
      (typeof value !== "number" || !Number.isInteger(value) || value <= 0)
    )
      errors.push({ field: key, message: "Must be an integer greater than 0" });
    if (
      key === "price" &&
      (typeof value !== "number" || !Number.isFinite(value) || value < 0)
    )
      errors.push({
        field: key,
        message: "Must be a number greater than or equal to 0",
      });
  }
  return errors;
};
