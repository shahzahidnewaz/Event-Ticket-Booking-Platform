import pool from "../../config/db";
import { AppError } from "../../utils/AppError";

export const findEventById = async (eventId: number) => {
  const result = await pool.query("SELECT * FROM events WHERE id = $1", [eventId]);
  return result.rows[0] || null;
};

export const createBookingWithSeats = async (
  eventId: number,
  attendeeId: number,
  ticketsBooked: number,
  totalPrice: string
) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const upd = await client.query(
      "UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2 AND available_seats >= $1",
      [ticketsBooked, eventId]
    );
    if (upd.rowCount === 0) {
      throw new AppError("Insufficient available seats for this event", 400);
    }

    const result = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [eventId, attendeeId, ticketsBooked, totalPrice]
    );

    await client.query("COMMIT");
    return result.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

export const findBookingsByUserId = async (userId: number) => {
  const result = await pool.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title AS event_title, e.date AS event_date, e.location AS event_location
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [userId]
  );
  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

export const findBookingById = async (bookingId: number) => {
  const result = await pool.query("SELECT * FROM bookings WHERE id = $1", [bookingId]);
  return result.rows[0] || null;
};

export const cancelBookingWithSeats = async (
  bookingId: number,
  ticketsBooked: number,
  eventId: number
) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const result = await client.query(
      "UPDATE bookings SET status = 'cancelled', updated_at = NOW() WHERE id = $1 AND status = 'confirmed' RETURNING *",
      [bookingId]
    );
    if (result.rowCount === 0) {
      throw new AppError("Booking is already cancelled", 409);
    }

    await client.query(
      "UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2",
      [ticketsBooked, eventId]
    );

    await client.query("COMMIT");
    return result.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};