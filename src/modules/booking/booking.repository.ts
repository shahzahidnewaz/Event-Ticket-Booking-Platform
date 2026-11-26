import pool from "../../config/db";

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

    await client.query(
      "UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2",
      [ticketsBooked, eventId]
    );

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
