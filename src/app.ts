import express, { Request, Response } from "express";
import { errorHandler } from "./middleware/error.middleware";
import { AppError } from "./utils/AppError";
import authRoutes from "./modules/auth/auth.routes";
import eventRoutes from "./modules/event/event.routes";
import bookingRoutes from "./modules/booking/booking.routes";

const app = express();

app.use(express.json());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});

app.all("/{*path}", (req: Request, _res: Response) => {
  throw new AppError(`Cannot find ${req.method} ${req.originalUrl}`, 404);
});

app.use(errorHandler);

export default app;
