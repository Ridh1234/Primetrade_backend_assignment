import type { NextFunction, Request, Response } from "express";
import type { AnyZodObject, ZodError } from "zod";
import { HttpError } from "../utils/http-error.js";

export const validate =
  (schema: AnyZodObject) => (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query
    });

    if (!result.success) {
      const details = formatZodError(result.error);
      return next(new HttpError(400, "Validation failed", details));
    }

    req.body = result.data.body ?? req.body;
    req.params = result.data.params ?? req.params;
    return next();
  };

function formatZodError(error: ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));
}
