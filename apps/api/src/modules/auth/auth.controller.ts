import type { Request, Response } from "express";
import { loginUser, registerUser } from "./auth.service.js";

export async function register(req: Request, res: Response) {
  const result = await registerUser(req.body);
  return res.status(201).json({ success: true, message: "Registration successful", data: result });
}

export async function login(req: Request, res: Response) {
  const result = await loginUser(req.body);
  return res.status(200).json({ success: true, message: "Login successful", data: result });
}

export async function me(req: Request, res: Response) {
  return res.status(200).json({ success: true, data: { user: req.user } });
}
