import { Request, Response, NextFunction } from "express";
import { createBookingSchema } from "./booking.validation";
import { bookTickets, getUserBookings, cancelBooking } from "./booking.service";
import { AppError } from "../../utils/AppError";
import { parseId } from "../../utils/parseId";

export const createBookingHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const parsed = createBookingSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((e: { path: PropertyKey[]; message: string }) => ({
        field: e.path.join("."),
        message: e.message,
      }));
      return next(new AppError("Validation Error", 400, errors));
    }

    const { event_id, tickets_booked } = parsed.data;
    const booking = await bookTickets(event_id, req.user!.id, tickets_booked);

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: booking,
    });
  } catch (err) {
    next(err);
  }
};

export const getUserBookingsHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookings = await getUserBookings(req.user!.id);
    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (err) {
    next(err);
  }
};

export const cancelBookingHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return next(new AppError("Invalid booking id", 400));

    const booking = await cancelBooking(id, req.user!.id);
    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (err) {
    next(err);
  }
};