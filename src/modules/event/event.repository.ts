import pool from "../../config/db";

export const insertEvent = async (
  title: string,
  description: string,
  category: string,
  date: string,
  location: string,
  total_seats: number,
  price: number,
  organizer_id: number
) => {
  const result = await pool.query(
    `INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [title, description, category, date, location, total_seats, price, organizer_id]
  );
  return result.rows[0];
};

export const findAllEvents = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC`,
      [`%${search}%`]
    );
    return result.rows;
  }
  const result = await pool.query(`SELECT * FROM events ORDER BY created_at DESC`);
  return result.rows;
};

export const findEventById = async (id: number) => {
  const result = await pool.query(`SELECT * FROM events WHERE id = $1`, [id]);
  return result.rows[0] || null;
};

export const findOrganizerById = async (id: number) => {
  const result = await pool.query(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
};

export const updateEventById = async (id: number, fields: Record<string, unknown>) => {
  const keys = Object.keys(fields);
  const values = Object.values(fields);
  const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(", ");
  const result = await pool.query(
    `UPDATE events SET ${setClause}, updated_at = NOW() WHERE id = $${keys.length + 1} RETURNING *`,
    [...values, id]
  );
  return result.rows[0];
};

export const countConfirmedBookings = async (eventId: number) => {
  const result = await pool.query(
    `SELECT COALESCE(SUM(tickets_booked), 0) AS sold FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );
  return parseInt(result.rows[0].sold, 10);
};

export const deleteEventById = async (id: number) => {
  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);
};
