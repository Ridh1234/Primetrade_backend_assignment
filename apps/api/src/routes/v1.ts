import { Router } from "express";
import { adminRouter } from "../modules/admin/admin.routes.js";
import { authRouter } from "../modules/auth/auth.routes.js";
import { productRouter } from "../modules/products/product.routes.js";

export const v1Router = Router();

v1Router.use("/auth", authRouter);
v1Router.use("/products", productRouter);
v1Router.use("/admin", adminRouter);
