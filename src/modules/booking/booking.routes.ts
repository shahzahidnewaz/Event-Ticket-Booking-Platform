import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { createBookingHandler } from "./booking.controller";

const router = Router();

router.post("/", authenticate, authorize("attendee", "organizer"), createBookingHandler);

export default router;
