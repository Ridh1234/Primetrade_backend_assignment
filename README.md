# Primetrade Backend Developer Intern Assignment

![Node.js](https://img.shields.io/badge/Node.js-20+-1f7a45?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-2f74c0?style=for-the-badge&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-REST_API-222222?style=for-the-badge&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-PostgreSQL-15364f?style=for-the-badge&logo=prisma&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-149eca?style=for-the-badge&logo=react&logoColor=white)

A full-stack submission for the Primetrade Backend Developer Intern assignment.

The project demonstrates secure authentication, role-based access control, versioned REST APIs, database-backed CRUD operations, API documentation, deployment readiness, and a working frontend dashboard that exercises the backend end to end.

## Live Local URLs

| Service | URL |
| --- | --- |
| API | `http://localhost:4000` |
| Swagger Docs | `http://localhost:4000/api/docs` |
| Frontend | `http://localhost:5173` |

If `5173` is already busy, Vite will automatically use the next available port such as `5174`.

## Demo Credentials

```text
Email: admin@primetrade.ai
Password: Admin@12345
Role: ADMIN
```

```text
Email: analyst@primetrade.ai
Password: User@12345
Role: USER
```

## What This Project Includes

| Area | Implementation |
| --- | --- |
| Authentication | Register, login, password hashing with bcrypt, JWT access tokens |
| Authorization | Role-based access control with `USER` and `ADMIN` roles |
| CRUD Entity | Product create, read, update, delete with ownership rules |
| Database | PostgreSQL schema managed with Prisma migrations |
| Validation | Zod request validation for auth, params, query, and body payloads |
| Security | Helmet, CORS allowlist, rate limiting, input sanitization, safe errors |
| API Docs | Swagger UI plus Postman collection |
| Frontend | React dashboard for login, registration, product CRUD, and admin review |
| Deployment | Dockerfiles and Docker Compose setup |
| Scalability | Dedicated scalability notes in `docs/SCALABILITY.md` |

## Tech Stack

| Layer | Tools |
| --- | --- |
| Backend | Node.js, Express 5, TypeScript |
| Database | PostgreSQL, Prisma ORM |
| Auth | JWT, bcryptjs |
| Validation | Zod |
| Security | Helmet, CORS, express-rate-limit |
| Docs | Swagger UI, Postman |
| Frontend | React, Vite, TypeScript, lucide-react |
| DevOps | Docker, Docker Compose |

## Quick Start

Run from the project root:

```powershell
npm install
copy apps\api\.env.example apps\api\.env
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run dev
```

For a hosted PostgreSQL database such as Neon or Supabase, update `apps/api/.env` first:

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=use-a-long-random-secret-here
JWT_EXPIRES_IN=1h
CORS_ORIGIN=http://localhost:5173,http://localhost:5174,http://localhost:5175
```

Then use the deployment-safe migration command:

```powershell
npm run prisma:deploy -w @primetrade/api
npm run db:seed
npm run dev
```

## Docker Setup

```powershell
docker compose up --build
```

Docker services:

| Service | URL |
| --- | --- |
| API | `http://localhost:4000` |
| Swagger | `http://localhost:4000/api/docs` |
| Web | `http://localhost:5173` |
| PostgreSQL | `localhost:5432` |

## API Overview

All API routes are versioned under `/api/v1`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | API health check |
| `POST` | `/api/v1/auth/register` | Public | Create a new user |
| `POST` | `/api/v1/auth/login` | Public | Login and receive JWT |
| `GET` | `/api/v1/auth/me` | Authenticated | Get current user profile |
| `GET` | `/api/v1/products` | Authenticated | List products visible to current user |
| `POST` | `/api/v1/products` | Authenticated | Create a product |
| `GET` | `/api/v1/products/:id` | Owner or Admin | Fetch one product |
| `PATCH` | `/api/v1/products/:id` | Owner or Admin | Update a product |
| `DELETE` | `/api/v1/products/:id` | Owner or Admin | Delete a product |
| `GET` | `/api/v1/admin/users` | Admin only | List users with product counts |

## API Response Shape

Successful responses follow a consistent envelope:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@primetrade.ai",
      "role": "ADMIN"
    },
    "token": "jwt-token"
  }
}
```

Error responses are also standardized:

```json
{
  "success": false,
  "message": "Validation failed",
  "details": [
    {
      "path": "body.email",
      "message": "Invalid email"
    }
  ]
}
```

## Frontend Experience

The React dashboard is intentionally simple but complete:

- Login and registration forms
- Admin demo credential shortcut
- JWT-backed protected dashboard
- Product create, search, edit, and delete flows
- Admin-only user access review
- Success and error messages from real API responses
- Swagger documentation link from the dashboard

## Project Structure

```text
apps/
  api/
    prisma/
      migrations/      # SQL migration history
      schema.prisma    # User, Product, Role schema
      seed.ts          # Demo users and sample products
    src/
      config/          # Environment validation and Prisma client
      docs/            # Swagger OpenAPI definition
      middleware/      # Auth, RBAC, validation, sanitization, errors
      modules/
        admin/         # Admin-only APIs
        auth/          # Register, login, current user
        products/      # Product CRUD and ownership rules
      routes/          # API version router
      utils/           # JWT, async handler, HTTP errors
  web/
    src/
      api.ts           # Frontend API client
      App.tsx          # Dashboard UI
      styles.css       # Responsive interface styling
docs/
  Primetrade.postman_collection.json
  SCALABILITY.md
```

## Useful Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start backend and frontend together |
| `npm run dev:api` | Start only the API |
| `npm run dev:web` | Start only the frontend |
| `npm run build` | Build both apps |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:migrate` | Run local development migration |
| `npm run prisma:deploy -w @primetrade/api` | Apply committed migrations to hosted DB |
| `npm run db:seed` | Seed demo accounts and sample products |

## Security Decisions

- Passwords are hashed with bcrypt before storage.
- JWT payload contains only minimal identity claims.
- Admin routes require both a valid token and `ADMIN` role.
- Product access checks enforce owner or admin permissions.
- Zod validation rejects malformed request payloads.
- Helmet adds baseline HTTP security headers.
- Rate limiting protects the API from noisy traffic.
- CORS origins are controlled through environment configuration.
- Sensitive `.env` files are excluded from Git.

## Scalability Notes

The codebase is organized by feature module, making it easy to add new domains without turning the API into a single large routes file. The API is stateless, so it can be horizontally scaled behind a load balancer.

For a production path, see:

```text
docs/SCALABILITY.md
```

That document covers connection pooling, Redis caching, read replicas, background jobs, load balancing, observability, and future service boundaries.

## Submission Checklist

| Requirement | Status |
| --- | --- |
| User registration and login | Complete |
| Password hashing | Complete |
| JWT authentication | Complete |
| Role-based access control | Complete |
| CRUD APIs for secondary entity | Complete |
| API versioning | Complete |
| Error handling | Complete |
| Request validation | Complete |
| Swagger or Postman docs | Complete |
| PostgreSQL schema | Complete |
| Basic frontend UI | Complete |
| Docker readiness | Complete |
| Scalability note | Complete |

## Reviewer Notes

Start with the admin account to see every feature, including admin-only user listing. Then register a normal user to verify that product visibility is correctly scoped to that user's own records.

The fastest review path is:

```text
1. Open the frontend.
2. Login with the admin credentials.
3. Create, edit, search, and delete a product.
4. Open Swagger from the dashboard.
5. Review docs/SCALABILITY.md for deployment thinking.
```
