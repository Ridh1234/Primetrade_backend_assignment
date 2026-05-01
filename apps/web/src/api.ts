import type { AdminUser, Product, ProductFormInput, User } from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api/v1";

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: unknown
  ) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}, token?: string) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = (await response.json()) as ApiEnvelope<T> & { details?: unknown };

  if (!response.ok) {
    throw new ApiError(payload.message ?? "Request failed", response.status, payload.details);
  }

  return payload.data;
}

export const api = {
  async register(input: { name: string; email: string; password: string }) {
    return request<{ user: User; token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },
  async login(input: { email: string; password: string }) {
    return request<{ user: User; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },
  async me(token: string) {
    return request<{ user: User }>("/auth/me", {}, token);
  },
  async products(token: string, search: string) {
    const params = new URLSearchParams({ page: "1", limit: "20" });
    if (search.trim()) {
      params.set("search", search.trim());
    }

    return request<{ items: Product[]; meta: { total: number; page: number; limit: number; totalPages: number } }>(
      `/products?${params.toString()}`,
      {},
      token
    );
  },
  async createProduct(token: string, input: ProductFormInput) {
    return request<{ product: Product }>(
      "/products",
      {
        method: "POST",
        body: JSON.stringify(toProductPayload(input))
      },
      token
    );
  },
  async updateProduct(token: string, id: string, input: ProductFormInput) {
    return request<{ product: Product }>(
      `/products/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(toProductPayload(input))
      },
      token
    );
  },
  async deleteProduct(token: string, id: string) {
    return request<void>(`/products/${id}`, { method: "DELETE" }, token);
  },
  async adminUsers(token: string) {
    return request<{ users: AdminUser[] }>("/admin/users", {}, token);
  }
};

function toProductPayload(input: ProductFormInput) {
  return {
    name: input.name,
    description: input.description || undefined,
    price: Number(input.price),
    stock: Number(input.stock)
  };
}
