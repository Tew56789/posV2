# Release Notes (2026-02-17)

## Summary
- Hardened backend API contracts, validation, and standardized error responses.
- Added transaction-safe stock operations for sales, purchases, transfers, and adjustments.
- Added observability stack: request ID, structured request/error logs, and audit logs.
- Added security hardening: security headers, global/API rate limiting, auth route limiter, payload size limits.
- Improved report performance by replacing N+1 patterns with aggregate-driven queries.
- Improved frontend UX/UI for key flows and strengthened i18n consistency and export reliability.

## Backend
- New middleware and utilities:
  - `requestContext`, `requestLogger`, `securityHeaders`, `rateLimit`, `validate`
  - `apiError`, `logger`, `audit`, `stock`, `transaction`
- New model:
  - `AuditLog`
- Added migration and release scripts:
  - `npm run migrate:stock-reserved`
  - `npm run release:check`
- Added backend test suite (`node --test`) for health, error handler, API errors, and security limiter behavior.

## Frontend
- UX/UI refinements across Sales, Inventory, Reports, Products, Customers, and Login flows.
- Improved receipt PDF handling and report rendering.
- Improved locale handling and consistency checks.
- Added frontend utility tests for auth, currency formatting, and report export rows.

## Verification
- Backend tests: pass.
- Frontend tests: pass.
- Frontend production build: pass.
- Migration `stock_reserved`: completed.

## Manual Post-Deploy Checks
- Validate auth login/rate limit behavior.
- Run sale/purchase/transfer/adjustment flows and verify stock + audit logs.
- Validate reports (daily/monthly/profit/inventory) and export outputs.
- Validate TH/EN switch on key pages.
