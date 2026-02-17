# Backend Release Checklist

## 1) Environment
- Copy `backend/.env.example` to `backend/.env` and set real values.
- Confirm `NODE_ENV=production`.
- Confirm MongoDB URI points to the production cluster.

## 2) Pre-release checks
- Run `npm test` in `backend/`.
- Run `npm run release:check` in `backend/`.
- Review API error payload shape in staging (`code`, `message`, `requestId`).

## 3) Data migration
- Run `npm run migrate:stock-reserved` in `backend/` once per environment.
- Verify no documents with missing `stock_reserved`:
  - Mongo query: `{ stock_reserved: { $exists: false } }`

## 4) Runtime hardening
- Confirm rate-limit behavior on:
  - `/api/auth/login` (strict limiter)
  - general `/api/*` endpoints (global limiter)
- Confirm payload limits reject oversized body (> 1MB).
- Confirm response headers include security headers and `x-request-id`.

## 5) Post-release smoke checks
- `GET /api/health` returns `requestId`.
- Create sale/purchase/transfer/adjustment and confirm audit logs are written.
- Open reports endpoints and validate response time and totals.
