import type { Product, Role } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { HttpError } from "../../utils/http-error.js";

interface Actor {
  id: string;
  role: Role;
}

interface ListInput {
  actor: Actor;
  search?: string;
  page: number;
  limit: number;
}

function serializeProduct(product: Product) {
  return {
    ...product,
    price: Number(product.price)
  };
}

function productAccessFilter(actor: Actor) {
  return actor.role === "ADMIN" ? {} : { ownerId: actor.id };
}

export async function listProducts({ actor, search, page, limit }: ListInput) {
  const where: Prisma.ProductWhereInput = {
    ...productAccessFilter(actor),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } }
          ]
        }
      : {})
  };

  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.product.count({ where })
  ]);

  return {
    items: items.map(serializeProduct),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function createProduct(
  actor: Actor,
  input: { name: string; description?: string | null; price: number; stock: number }
) {
  const product = await prisma.product.create({
    data: {
      name: input.name,
      description: input.description,
      price: new Prisma.Decimal(input.price),
      stock: input.stock,
      ownerId: actor.id
    }
  });

  return serializeProduct(product);
}

export async function getProductById(actor: Actor, id: string) {
  const product = await prisma.product.findFirst({
    where: { id, ...productAccessFilter(actor) }
  });

  if (!product) {
    throw new HttpError(404, "Product not found");
  }

  return serializeProduct(product);
}

export async function updateProduct(
  actor: Actor,
  id: string,
  input: Partial<{ name: string; description?: string | null; price: number; stock: number }>
) {
  await getProductById(actor, id);

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.price !== undefined ? { price: new Prisma.Decimal(input.price) } : {}),
      ...(input.stock !== undefined ? { stock: input.stock } : {})
    }
  });

  return serializeProduct(product);
}

export async function deleteProduct(actor: Actor, id: string) {
  await getProductById(actor, id);
  await prisma.product.delete({ where: { id } });
}
