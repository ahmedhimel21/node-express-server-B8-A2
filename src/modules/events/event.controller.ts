import type { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/responseHandler";

const createEvent = async (req: Request, res: Response) => {
  try {
    const result = await eventService.createEventIntoDB(req.body, req.user);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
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

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const result = await eventService.getAllEventsFromDB();
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result.rows,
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

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await eventService.getSingleEventFromDB(id as string);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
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

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await eventService.deleteEventFromDB(
      id as string,
      req.user!.id,
    );
    if (result.rowCount === 0) {
      sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "Event not found",
      });
    }
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null,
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

const updateEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await eventService.updateEventIntoDB(
      req.body,
      id as string,
      req.user!.id,
    );
    if (result.rowCount === 0) {
      sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "Event not found",
      });
    }
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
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

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  deleteEvent,
  updateEvent,
};
