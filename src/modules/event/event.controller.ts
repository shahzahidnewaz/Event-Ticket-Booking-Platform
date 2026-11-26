import { Request, Response, NextFunction } from "express";
import { createEventSchema, updateEventSchema } from "./event.validation";
import {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
} from "./event.service";
import { AppError } from "../../utils/AppError";

export const createEventHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((e: { path: PropertyKey[]; message: string }) => ({
        field: e.path.join("."),
        message: e.message,
      }));
      return next(new AppError("Validation Error", 400, errors));
    }

    const { title, description, category, date, location, total_seats, price } = parsed.data;
    const organizer_id = req.user!.id;

    const event = await createEvent(title, description, category, date, location, total_seats, price, organizer_id);

    res.status(201).json({ success: true, message: "Event created successfully", data: event });
  } catch (err) {
    next(err);
  }
};

export const getAllEventsHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const search = req.query.search as string | undefined;
    const events = await getAllEvents(search);
    res.status(200).json({ success: true, message: "Events retrieved successfully", data: events });
  } catch (err) {
    next(err);
  }
};

export const getSingleEventHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) return next(new AppError("Invalid event id", 400));

    const event = await getSingleEvent(id);
    res.status(200).json({ success: true, message: "Event retrieved successfully", data: event });
  } catch (err) {
    next(err);
  }
};

export const updateEventHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) return next(new AppError("Invalid event id", 400));

    const parsed = updateEventSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((e: { path: PropertyKey[]; message: string }) => ({
        field: e.path.join("."),
        message: e.message,
      }));
      return next(new AppError("Validation Error", 400, errors));
    }

    const event = await updateEvent(id, req.user!.id, parsed.data as Record<string, unknown>);
    res.status(200).json({ success: true, message: "Event updated successfully", data: event });
  } catch (err) {
    next(err);
  }
};

export const deleteEventHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) return next(new AppError("Invalid event id", 400));

    await deleteEvent(id, req.user!.id);
    res.status(200).json({ success: true, message: "Event deleted successfully", data: null });
  } catch (err) {
    next(err);
  }
};
