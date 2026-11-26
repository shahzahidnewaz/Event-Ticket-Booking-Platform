import express, { Request, Response } from "express";
import { errorHandler } from "./middleware/error.middleware";
import { AppError } from "./utils/AppError";

const app = express();

app.use(express.json());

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
