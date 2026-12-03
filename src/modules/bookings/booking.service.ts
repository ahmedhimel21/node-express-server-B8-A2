import { pool } from "../../db";
import AppError from "../../utils/AppError";
import type { IBookingTickets } from "./booking.interface";

const bookEventTicketsIntoDB = async (
  payload: IBookingTickets,
  attendeeId: number,
) => {
  const { event_id, tickets_booked } = payload;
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

export const bookingService = {
  bookEventTicketsIntoDB,
  getUserBookingsFromDB,
};
