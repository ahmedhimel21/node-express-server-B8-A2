import type { Request, Response } from "express";
import { userService } from "./users.service";
import sendResponse from "../../utils/responseHandler";

const signUp = async (req: Request, res: Response) => {
  try {
    const result = await userService.signUpUserIntoDB(req.body);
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

export const userController = {
  signUp,
};
