import { z } from "zod";

export const createBookingSchema = z.object({
  event_id: z.number().int().gt(0),
  tickets_booked: z.number().int().gt(0),
});
