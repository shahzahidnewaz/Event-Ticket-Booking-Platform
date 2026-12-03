import { AppError } from "../../utils/AppError";
import {
  insertEvent,
  findAllEvents,
  findEventById,
  findOrganizerById,
  updateEventById,
  countConfirmedBookings,
  deleteEventById,
} from "./event.repository";
import { updateEventSchema } from "./event.validation";

export const createEvent = async (
  title: string,
  description: string,
  category: string,
  date: string,
  location: string,
  total_seats: number,
  price: number,
  organizer_id: number
) => {
  return await insertEvent(title, description, category, date, location, total_seats, price, organizer_id);
};

export const getAllEvents = async (search?: string) => {
  return await findAllEvents(search);
};

export const getSingleEvent = async (id: number) => {
  const event = await findEventById(id);
  if (!event) throw new AppError("Event not found", 404);

  const organizer = await findOrganizerById(event.organizer_id);
  return { ...event, organizer };
};

export const updateEvent = async (
  id: number,
  organizerId: number,
  body: unknown
) => {
  const event = await findEventById(id);
  if (!event) throw new AppError("Event not found", 404);
  if (event.organizer_id !== organizerId) throw new AppError("Access denied", 403);

  const parsed = updateEventSchema.safeParse(body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((e: { path: PropertyKey[]; message: string }) => ({
      field: e.path.join("."),
      message: e.message,
    }));
    throw new AppError("Validation Error", 400, errors);
  }
  const updates: Record<string, unknown> = { ...parsed.data };

  if (updates.total_seats !== undefined) {
    const sold = await countConfirmedBookings(id);
    const newAvailable = (updates.total_seats as number) - sold;
    if (newAvailable < 0) {
      throw new AppError("total_seats cannot be less than tickets already sold", 400);
    }
    updates.available_seats = newAvailable;
  }

  return await updateEventById(id, updates);
};

export const deleteEvent = async (id: number, organizerId: number) => {
  const event = await findEventById(id);
  if (!event) throw new AppError("Event not found", 404);
  if (event.organizer_id !== organizerId) throw new AppError("Access denied", 403);

  const sold = await countConfirmedBookings(id);
  if (sold > 0) {
    throw new AppError("Cannot delete event with confirmed bookings", 400);
  }

  await deleteEventById(id);
};