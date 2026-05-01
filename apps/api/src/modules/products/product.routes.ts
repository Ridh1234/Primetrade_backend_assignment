import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { destroy, index, patch, show, store } from "./product.controller.js";
import {
  createProductSchema,
  listProductsSchema,
  productIdSchema,
  updateProductSchema
} from "./product.schemas.js";

export const productRouter = Router();

productRouter.use(authenticate);
productRouter.get("/", validate(listProductsSchema), asyncHandler(index));
productRouter.post("/", validate(createProductSchema), asyncHandler(store));
productRouter.get("/:id", validate(productIdSchema), asyncHandler(show));
productRouter.patch("/:id", validate(updateProductSchema), asyncHandler(patch));
productRouter.delete("/:id", validate(productIdSchema), asyncHandler(destroy));
