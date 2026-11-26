import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  date: z.string().datetime({ offset: true }),
  location: z.string().min(1),
  total_seats: z.number().int().gt(0),
  price: z.number().gte(0),
});

export const updateEventSchema = z
  .object({
    title: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    date: z.string().datetime({ offset: true }).optional(),
    location: z.string().min(1).optional(),
    total_seats: z.number().int().gt(0).optional(),
    price: z.number().gte(0).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });
