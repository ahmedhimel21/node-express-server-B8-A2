import type { Request, Response } from "express";
import sendResponse from "../../utils/responseHandler";
import { bookingService } from "./booking.service";

const bookEventTickets = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.bookEventTicketsIntoDB(
      req.body,
      req.user!.id,
    );
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0],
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

export const bookingController = {
  bookEventTickets,
};
