import { AppError } from "../../utils/AppError";
import {
  findEventById,
  createBookingWithSeats,
  findBookingsByUserId,
  findBookingById,
  cancelBookingWithSeats,
} from "./booking.repository";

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

export const getUserBookings = async (userId: number) => {
  return await findBookingsByUserId(userId);
};

export const cancelBooking = async (bookingId: number, userId: number) => {
  const booking = await findBookingById(bookingId);
  if (!booking) throw new AppError("Booking not found", 404);
  if (booking.attendee_id !== userId) throw new AppError("Access denied", 403);
  if (booking.status === "cancelled") throw new AppError("Booking is already cancelled", 409);

  const event = await findEventById(booking.event_id);
  if (event && new Date(event.date) < new Date()) {
    throw new AppError("Cannot cancel a booking for an event that has already passed", 400);
  }

  return await cancelBookingWithSeats(bookingId, booking.tickets_booked, booking.event_id);
};