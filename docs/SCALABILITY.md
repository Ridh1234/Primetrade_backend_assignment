# Scalability Notes

## Current Design

The project is structured around independently testable modules. Each module owns its routes, validation schemas, service logic, and data access boundaries. This makes it straightforward to add new entities, move modules into separate services later, or introduce queue-driven workflows without rewriting the whole API.

## Production Readiness

- Run the API behind a load balancer such as Nginx, AWS ALB, or Cloud Run routing.
- Keep the API stateless by using JWT access tokens and centralized persistence.
- Store secrets in a managed secret vault instead of `.env` files.
- Use managed PostgreSQL with automated backups, read replicas, and connection pooling.
- Add structured logging aggregation through Datadog, Grafana Loki, or CloudWatch.
- Enforce TLS at the edge and use strict CORS origins per environment.

## Scaling Path

1. **Vertical to horizontal API scaling:** start with one API container, then scale replicas behind a load balancer because no request state is stored in memory.
2. **Database safety:** add PgBouncer for connection pooling and read replicas for high-read endpoints.
3. **Caching:** cache read-heavy lists and computed analytics in Redis with short TTLs and explicit invalidation on writes.
4. **Background jobs:** move emails, audit exports, and long-running analytics to a queue such as BullMQ, SQS, or RabbitMQ.
5. **Service boundaries:** split authentication, catalog/product operations, and analytics into separate services when team ownership or traffic patterns justify it.
6. **Observability:** add request IDs, distributed tracing, error budgets, and endpoint-level latency dashboards.

## Security Hardening

- Rotate JWT secrets and use asymmetric keys for larger teams.
- Prefer short-lived access tokens with httpOnly refresh cookies for browser production apps.
- Add audit logs for admin actions.
- Add device/session revocation for sensitive workflows.
- Rate-limit login attempts by IP and email.
- Add CI checks for dependency audits, linting, type checks, and migrations.
