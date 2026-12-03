import { Router } from "express";
import { USER_ROLE } from "../../types";
import auth from "../../middleware/auth";
import { bookingController } from "./booking.controller";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.bookEventTickets,
);

export const bookingRoute = router;
