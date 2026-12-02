import type { IEvent } from "./event.interface";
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

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  deleteEventFromDB,
};
