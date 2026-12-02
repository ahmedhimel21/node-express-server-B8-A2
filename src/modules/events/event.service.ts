import type { IEvent, IUpdateEvent } from "./event.interface";
import { pool } from "../../db";

const createEventIntoDB = async (event: IEvent, organizer_id: string) => {
  const { title, description, category, date, location, total_seats, price } =
    event;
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
  const result = await pool.query(
    `
            SELECT * FROM events
            WHERE id=$1
        `,
    [id],
  );
  return result;
};

const deleteEventFromDB = async (id: string) => {
  const result = await pool.query(
    `
            DELETE FROM events
            WHERE id=$1
        `,
    [id],
  );
  return result;
};

const updateEventIntoDB = async (payload: IUpdateEvent, id: string) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;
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
    updated_at = NOW()
    WHERE id=$8 RETURNING *
      `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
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
