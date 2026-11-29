import bcrypt from "bcryptjs";
import type { IUser } from "./users.interface";
import { pool } from "../../db";

const signUpUserIntoDB = async (payload: IUser) => {
  const { name, email, password, role } = payload;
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

export const userService = {
  signUpUserIntoDB,
};
