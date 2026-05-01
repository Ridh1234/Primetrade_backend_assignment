import { z } from "zod";

const productBody = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(500).optional().nullable(),
  price: z.coerce.number().nonnegative().max(999999.99),
  stock: z.coerce.number().int().min(0).max(100000)
});

const idParam = z.object({
  id: z.string().uuid()
});

export const listProductsSchema = z.object({
  query: z.object({
    search: z.string().max(80).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(10)
  })
});

export const createProductSchema = z.object({
  body: productBody
});

export const productIdSchema = z.object({
  params: idParam
});

export const updateProductSchema = z.object({
  params: idParam,
  body: productBody.partial().refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required"
  })
});
