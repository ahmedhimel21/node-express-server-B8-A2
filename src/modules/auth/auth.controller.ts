import type { Request, Response } from "express";
import sendResponse from "../../utils/responseHandler";
import { authService } from "./auth.service";
import AppError from "../../utils/AppError";

const signUp = async (req: Request, res: Response) => {
  try {
    const result = await authService.signUpUserIntoDB(req.body);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    if ((error as { code?: string }).code === "23505")
      throw new AppError(409, "Email already registered");
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message || "Internal Server error",
      error: error,
    });
  }
};

const loginUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.loginUserIntoDB(req.body);

    const {
      accessToken,
      user: { id, name, email, role },
    } = result;

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: {
        token: accessToken,
        user: { id, name, email, role },
      },
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message || "Internal Server error",
      error: error,
    });
  }
};

export const authController = {
  signUp,
  loginUser,
};
