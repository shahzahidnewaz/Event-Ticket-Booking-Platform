import { AppError } from "../../utils/AppError";
import { findEventById, createBookingWithSeats } from "./booking.repository";

export const bookTickets = async (
  eventId: number,
  attendeeId: number,
  ticketsBooked: number
) => {
  const event = await findEventById(eventId);
  if (!event) {
    throw new AppError("Event not found", 404);
  }

  if (event.organizer_id === attendeeId) {
    throw new AppError("Organizers cannot book tickets for their own events", 403);
  }

  if (new Date(event.date) < new Date()) {
    throw new AppError("Cannot book tickets for an event that has already passed", 400);
  }

  if (event.available_seats < ticketsBooked) {
    throw new AppError("Insufficient available seats for this event", 400);
  }

  const totalPrice = (Number(event.price) * ticketsBooked).toFixed(2);

  return await createBookingWithSeats(eventId, attendeeId, ticketsBooked, totalPrice);
};
