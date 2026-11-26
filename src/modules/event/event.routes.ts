import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import {
  createEventHandler,
  getAllEventsHandler,
  getSingleEventHandler,
  updateEventHandler,
  deleteEventHandler,
} from "./event.controller";

const router = Router();

router.get("/", getAllEventsHandler);
router.get("/:id", getSingleEventHandler);
router.post("/", authenticate, authorize("organizer"), createEventHandler);
router.patch("/:id", authenticate, authorize("organizer"), updateEventHandler);
router.delete("/:id", authenticate, authorize("organizer"), deleteEventHandler);

export default router;
