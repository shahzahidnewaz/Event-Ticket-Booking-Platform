import { Request, Response, NextFunction } from "express";
import { signupSchema, loginSchema } from "./auth.validation";
import { registerUser, loginUser } from "./auth.service";
import { AppError } from "../../utils/AppError";

export const signup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((e: { path: PropertyKey[]; message: string }) => ({
        field: e.path.join("."),
        message: e.message,
      }));
      return next(new AppError("Validation Error", 400, errors));
    }

    const { name, email, password, role } = parsed.data;
    const user = await registerUser(name, email, password, role);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((e: { path: PropertyKey[]; message: string }) => ({
        field: e.path.join("."),
        message: e.message,
      }));
      return next(new AppError("Validation Error", 400, errors));
    }

    const { email, password } = parsed.data;
    const data = await loginUser(email, password);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data,
    });
  } catch (err) {
    next(err);
  }
};