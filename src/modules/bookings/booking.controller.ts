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
      message: error?.message || "Internal server error",
      error: error,
    });
  }
};

const getUserBookings = async (req: Request, res: Response) => {
  try {
    const attendeeId = req.user!.id;
    const result = await bookingService.getUserBookingsFromDB(attendeeId);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message || "Internal server error",
      error: error,
    });
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  try {
    const bookingId = Number(req.params.id);
    const attendeeId = req.user!.id;
    const result = await bookingService.cancelBookingIntoDB(
      bookingId,
      attendeeId,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message || "Internal server error",
      error: error,
    });
  }
};

export const bookingController = {
  bookEventTickets,
  getUserBookings,
  cancelBooking,
};
