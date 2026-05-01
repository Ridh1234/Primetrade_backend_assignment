import swaggerJSDoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Primetrade Backend Intern Assignment API",
      version: "1.0.0",
      description: "Versioned REST API with JWT authentication, role-based access, and product CRUD."
    },
    servers: [
      {
        url: "http://localhost:4000/api/v1",
        description: "Local development"
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      },
      schemas: {
        RegisterInput: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string", example: "Demo User" },
            email: { type: "string", example: "demo@primetrade.ai" },
            password: { type: "string", example: "User@12345" }
          }
        },
        LoginInput: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", example: "admin@primetrade.ai" },
            password: { type: "string", example: "Admin@12345" }
          }
        },
        ProductInput: {
          type: "object",
          required: ["name", "price", "stock"],
          properties: {
            name: { type: "string", example: "BTC Signal Plan" },
            description: { type: "string", example: "Premium signal product for crypto analysts" },
            price: { type: "number", example: 49.99 },
            stock: { type: "integer", example: 25 }
          }
        }
      }
    },
    paths: {
      "/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a new user",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RegisterInput" }
              }
            }
          },
          responses: {
            "201": { description: "Registration successful" },
            "409": { description: "Email already registered" }
          }
        }
      },
      "/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Login with email and password",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginInput" }
              }
            }
          },
          responses: {
            "200": { description: "Login successful" },
            "401": { description: "Invalid credentials" }
          }
        }
      },
      "/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Get the current authenticated profile",
          security: [{ bearerAuth: [] }],
          responses: {
            "200": { description: "Current user" },
            "401": { description: "Authentication required" }
          }
        }
      },
      "/products": {
        get: {
          tags: ["Products"],
          summary: "List visible products",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "search", in: "query", schema: { type: "string" } },
            { name: "page", in: "query", schema: { type: "integer", default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", default: 10 } }
          ],
          responses: {
            "200": { description: "Product list" }
          }
        },
        post: {
          tags: ["Products"],
          summary: "Create a product",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProductInput" }
              }
            }
          },
          responses: {
            "201": { description: "Product created" }
          }
        }
      },
      "/products/{id}": {
        get: {
          tags: ["Products"],
          summary: "Get a product by id",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          responses: {
            "200": { description: "Product detail" },
            "404": { description: "Product not found" }
          }
        },
        patch: {
          tags: ["Products"],
          summary: "Update a product",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProductInput" }
              }
            }
          },
          responses: {
            "200": { description: "Product updated" }
          }
        },
        delete: {
          tags: ["Products"],
          summary: "Delete a product",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          responses: {
            "204": { description: "Product deleted" }
          }
        }
      },
      "/admin/users": {
        get: {
          tags: ["Admin"],
          summary: "List users with product counts",
          security: [{ bearerAuth: [] }],
          responses: {
            "200": { description: "User list" },
            "403": { description: "Admin role required" }
          }
        }
      }
    }
  },
  apis: []
});
