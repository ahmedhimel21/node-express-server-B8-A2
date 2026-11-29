import type { Request, Response } from "express";
import sendResponse from "../../utils/responseHandler";
import { authService } from "./auth.service";

const signUp = async (req: Request, res: Response) => {
  try {
    const result = await authService.signUpUserIntoDB(req.body);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "User registered successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 400,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const loginUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.loginUserIntoDB(req.body);

    const {
      accessToken,
      refreshToken,
      user: { id, name, email, role },
    } = result;

    res.cookie("refreshToken", refreshToken, {
      secure: false, // http -> false , https -> true / In Production -> true
      httpOnly: true, // Prevent XSS attack
      sameSite: "lax", // "none" , "strict", "lax" -> CSRF
      // maxAge
      path: "/",
      domain: "localhost", // .example.com
    });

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
      message: error?.message,
      error: error,
    });
  }
};

const generateToken = async (req: Request, res: Response) => {
  try {
    const result = await authService.generateAccessToken(
      req.cookies.refreshToken,
    );

    res.status(200).json({
      success: true,
      message: "Access token generated successfully!",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const authController = {
  signUp,
  loginUser,
  generateToken,
};
