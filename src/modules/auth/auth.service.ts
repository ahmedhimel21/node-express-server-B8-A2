import bcrypt from "bcryptjs";
import type { IUser } from "./auth.interface";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { pool } from "../../db";
import config from "../../config";
import {
  validateUserLoginInfo,
  validateUserSignupInfo,
} from "../../utils/validateUser";
import AppError from "../../utils/AppError";

const signUpUserIntoDB = async (payload: IUser) => {
  const { name, email, password, role } = payload;
  const errors = validateUserSignupInfo(name, email, password, role);
  if (errors.length) {
    throw new AppError(400, "Validation Error", errors);
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  const res = await pool.query(
    `
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
        RETURNING*
        `,
    [name, email, hashedPassword, role],
  );
  delete res.rows[0].password;
  return res;
};

const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  const { email, password } = payload;
  const errors = validateUserLoginInfo(email, password);
  if (errors.length) {
    throw new AppError(400, "Validation Error", errors);
  }
  const user = await pool.query(
    `
    SELECT * FROM users WHERE email=$1    
        `,
    [email],
  );

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);

  if (user.rowCount === 0 || !matchPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: "1h",
  });

  return { accessToken, user: user.rows[0] };
};

export const authService = {
  signUpUserIntoDB,
  loginUserIntoDB,
};
