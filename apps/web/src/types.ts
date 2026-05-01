export type Role = "USER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductFormInput {
  name: string;
  description: string;
  price: string;
  stock: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  _count: {
    products: number;
  };
}
