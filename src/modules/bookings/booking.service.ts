import { pool } from "../../db";
import AppError from "../../utils/AppError";
import { validateBooking } from "../../utils/validateBooking";
import type { IBookingTickets } from "./booking.interface";

const bookEventTicketsIntoDB = async (
  payload: IBookingTickets,
  attendeeId: number,
) => {
  const { event_id, tickets_booked } = payload;
  const errors = validateBooking(payload);
  if (errors.length) {
    throw new AppError(400, "Validation error");
  }
  const eventInfo = await pool.query(
    `
        SELECT id, organizer_id, date, available_seats, price
        FROM events
        WHERE id = $1
    `,
    [event_id],
  );
  if (eventInfo.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }
  const event = eventInfo.rows[0];

  if (Number(event.organizer_id) === attendeeId) {
    throw new AppError(403, "organizers cannot book their own events");
  }

  if (new Date(event.date).getTime() <= Date.now()) {
    throw new AppError(400, "This event has already passed");
  }

  if (Number(event.available_seats) < tickets_booked) {
    throw new AppError(400, "Insufficient seats available");
  }
  const total_price = Number(event.price) * Number(tickets_booked);
  const result = await pool.query(
    `
        INSERT INTO bookings (
          event_id,
          attendee_id,
          tickets_booked,
          total_price,
          status
        )
        SELECT
          id,
          $2,
          $3,
          $4,
          'confirmed'
        FROM events
        WHERE id = $1
        RETURNING *
      `,
    [event_id, attendeeId, tickets_booked, total_price],
  );
  if (result.rowCount !== 0) {
    await pool.query(
      `
        UPDATE events
        SET available_seats = available_seats - $1,
            updated_at = NOW()
        WHERE id = $2
      `,
      [tickets_booked, event_id],
    );
  }
  return result;
};

const getUserBookingsFromDB = async (attendeeId: number) => {
  const result = await pool.query(
    `
      SELECT
        b.id,
        json_build_object(
          'id', e.id,
          'title', e.title,
          'date', e.date,
          'location', e.location
        ) AS event,
        b.tickets_booked,
        b.total_price,
        b.status,
        b.created_at
      FROM bookings AS b
      INNER JOIN events AS e
        ON b.event_id = e.id
      WHERE b.attendee_id = $1
      ORDER BY b.created_at DESC
    `,
    [attendeeId],
  );

  return result.rows;
};

const cancelBookingIntoDB = async (bookingId: number, attendeeId: number) => {
  const bookingResult = await pool.query(
    `
        SELECT *
        FROM bookings
        WHERE id = $1
      `,
    [bookingId],
  );

  if (bookingResult.rows.length === 0) {
    throw new AppError(404, "Booking not found");
  }

  const booking = bookingResult.rows[0];

  if (Number(booking.attendee_id) !== attendeeId) {
    throw new AppError(403, "You are not allowed to cancel this booking");
  }

  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  const eventResult = await pool.query(
    `
        SELECT id, date
        FROM events
        WHERE id = $1
      `,
    [booking.event_id],
  );

  if (eventResult.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventResult.rows[0];

  if (new Date(event.date).getTime() <= Date.now()) {
    throw new AppError(400, "Cannot cancel booking after event has started");
  }

  if (new Date(event.date).getTime() <= Date.now())
    throw new AppError(400, "Cannot cancel booking after event has started");

  const result = await pool.query(
    `
        UPDATE bookings
        SET status = 'cancelled',
            updated_at = NOW()
        WHERE id = $1
        RETURNING *
      `,
    [bookingId],
  );

  if (result.rowCount !== 0) {
    await pool.query(
      `
        UPDATE events
        SET available_seats = available_seats + $1,
            updated_at = NOW()
        WHERE id = $2
      `,
      [booking.tickets_booked, booking.event_id],
    );
  }
  return result.rows[0];
};

export const bookingService = {
  bookEventTicketsIntoDB,
  getUserBookingsFromDB,
  cancelBookingIntoDB,
};
