import { Request, Response, NextFunction } from "express";
import { createBookingSchema } from "./booking.validation";
import { bookTickets } from "./booking.service";
import { AppError } from "../../utils/AppError";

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