import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { createBookingHandler, getUserBookingsHandler, cancelBookingHandler } from "./booking.controller";

const router = Router();

router.post("/", authenticate, authorize("attendee", "organizer"), createBookingHandler);
router.get("/", authenticate, getUserBookingsHandler);
router.patch("/:id/cancel", authenticate, cancelBookingHandler);

export default router;
