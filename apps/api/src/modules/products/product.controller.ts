import type { Request, Response } from "express";
import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct
} from "./product.service.js";

export async function index(req: Request, res: Response) {
  const rawSearch = req.query.search;
  const rawPage = req.query.page;
  const rawLimit = req.query.limit;

  const result = await listProducts({
    actor: req.user!,
    search: typeof rawSearch === "string" ? rawSearch : undefined,
    page: typeof rawPage === "string" ? Number(rawPage) : 1,
    limit: typeof rawLimit === "string" ? Number(rawLimit) : 10
  });

  return res.status(200).json({ success: true, data: result });
}

export async function store(req: Request, res: Response) {
  const product = await createProduct(req.user!, req.body);
  return res.status(201).json({ success: true, message: "Product created", data: { product } });
}

export async function show(req: Request, res: Response) {
  const product = await getProductById(req.user!, String(req.params.id));
  return res.status(200).json({ success: true, data: { product } });
}

export async function patch(req: Request, res: Response) {
  const product = await updateProduct(req.user!, String(req.params.id), req.body);
  return res.status(200).json({ success: true, message: "Product updated", data: { product } });
}

export async function destroy(req: Request, res: Response) {
  await deleteProduct(req.user!, String(req.params.id));
  return res.status(204).send();
}
