export interface IError {
  field: string;
  message: string;
}

const validateEmail = (email: unknown): email is string =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const validateUserSignupInfo = (
  name: unknown,
  email: unknown,
  password: unknown,
  role: unknown,
) => {
  const errors: IError[] = [];
  //? validating name
  if (typeof name !== "string" || !name.trim())
    errors.push({ field: "name", message: "Name is required" });

  //?validating email
  if (!validateEmail(email))
    errors.push({ field: "email", message: "A valid email is required" });

  //?validating password
  if (typeof password !== "string" || password.length < 1)
    errors.push({ field: "password", message: "Password is required" });

  //? validating role
  if (role !== "attendee" && role !== "organizer")
    errors.push({
      field: "role",
      message: "Role must be attendee or organizer",
    });
  return errors;
};

export const validateUserLoginInfo = (email: unknown, password: unknown) => {
  const errors: IError[] = [];
  if (!validateEmail(email))
    errors.push({ field: "email", message: "A valid email is required" });
  if (typeof password !== "string" || !password)
    errors.push({ field: "password", message: "Password is required" });
  return errors;
};
