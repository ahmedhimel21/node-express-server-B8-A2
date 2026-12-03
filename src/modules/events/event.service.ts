import type { IEvent, IUpdateEvent } from "./event.interface";
import { pool } from "../../db";
import type { JwtPayload } from "jsonwebtoken";
import { USER_ROLE } from "../../types";
import AppError from "../../utils/AppError";
import { validateEvent, validateUpdateInfo } from "../../utils/validateEvent";

const createEventIntoDB = async (
  event: IEvent,
  user: JwtPayload | undefined,
) => {
  const organizer_id = user!.id;
  const { title, description, category, date, location, total_seats, price } =
    event;
  const errors = validateEvent(event);
  if (errors.length) {
    throw new AppError(400, "Validation Error", errors);
  }
  if (user!.role !== USER_ROLE.organizer) {
    throw new AppError(403, "caller is not an organizer");
  }
  const result = await pool.query(
    `
  INSERT INTO events (title,description,category,date,location,total_seats,available_seats,price,organizer_id) VALUES
  ($1,$2,$3,$4,$5,$6,$6,$7,$8) RETURNING * 
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ],
  );
  return result;
};

const getAllEventsFromDB = async () => {
  const result = await pool.query(`
            SELECT * FROM events
        `);
  return result;
};

const getSingleEventFromDB = async (id: string) => {
  if (!/^[1-9]\d*$/.test(id)) {
    throw new AppError(400, "Invalid id");
  }
  const result = await pool.query(
    `
            SELECT * FROM events
            WHERE id=$1
        `,
    [id],
  );
  if (result.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }
  return result;
};

const deleteEventFromDB = async (id: string, organizer_id: string) => {
  const event = await pool.query(
    `
      SELECT * FROM events
      WHERE id=$1
    `,
    [id],
  );
  if (event.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }
  if (event.rows[0].organizer_id != organizer_id) {
    throw new AppError(403, "Not the owner");
  }
  const bookings = await pool.query(
    `
      SELECT 1 FROM bookings 
      WHERE event_id = $1 
      AND status = 'confirmed' LIMIT 1`,
    [id],
  );
  if (bookings.rowCount === 0)
    throw new AppError(
      400,
      "Event has confirmed bookings and cannot be deleted",
    );
  const result = await pool.query(
    `
            DELETE FROM events
            WHERE id=$1
        `,
    [id],
  );
  return result;
};

const updateEventIntoDB = async (
  payload: IUpdateEvent,
  id: string,
  organizer_id: string,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;
  validateUpdateInfo(payload);
  const event = await pool.query(
    `
        SELECT * FROM events
        WHERE id=$1
      `,
    [id],
  );
  if (event.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }
  if (event.rows[0].organizer_id !== organizer_id) {
    throw new AppError(403, "Not the owner");
  }
  const bookings = await pool.query(
    `
        SELECT * FROM bookings
        WHERE event_id=$1 
        AND status = 'confirmed'
      `,
    [id],
  );
  let bookedTicketCount = 0;
  for (let booking of bookings.rows)
    bookedTicketCount += booking.tickets_booked;
  let available_seats;
  if (total_seats !== undefined) {
    if (total_seats < bookedTicketCount) {
      throw new AppError(400, "total_seats below tickets sold");
    }

    available_seats = total_seats - bookedTicketCount;
  }
  const result = await pool.query(
    `
    UPDATE events 
    SET
    title = COALESCE($1, title),
    description = COALESCE($2, description),
    category = COALESCE($3, category),
    date = COALESCE($4, date),
    location = COALESCE($5, location),
    total_seats = COALESCE($6, total_seats),
    price = COALESCE($7, price),
    available_seats = COALESCE($8, available_seats),
    updated_at = NOW()
    WHERE id=$9 RETURNING *
      `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      available_seats ?? null,
      id,
    ],
  );
  return result;
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  deleteEventFromDB,
  updateEventIntoDB,
};
