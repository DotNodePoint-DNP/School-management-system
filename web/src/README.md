# Frontend architecture

The frontend is organized by responsibility:

- `src/app/` owns Next.js routes, metadata, and global styles.
- `src/features/` owns user-facing workflows and composed UI.
- `src/core/` owns cross-cutting concerns such as authorization, session contracts, configuration, and API access.
- `src/domains/` owns school business domains such as students, attendance, academics, finance, staff, admissions, transport, and reports.
- `src/shared/` owns reusable UI, forms, tables, and utilities.
- `src/lib/api/` remains the frontend transport boundary. Backend services can evolve independently behind these contracts.

## Domains

The marketing website is served on the primary domain, for example `Pathivara .example`. The ERP is served on the secondary application domain, for example `app.Pathivara .example`. `src/proxy.ts` rewrites the app subdomain root to the portal dashboard. Set `APP_SUBDOMAIN` in deployment environments; local development can use `/dashboard` directly.

## Roles

The frontend accepts system and custom roles. Effective permissions from the API determine visible workspaces and actions. These checks control the interface only; the API must independently authorize every request and enforce school/tenant scope.

Set `NEXT_PUBLIC_API_URL` at build time to the browser-reachable backend origin, optionally including `/api/v1` (for example, `https://api.example.com/api/v1`). The shared API client adds `/api/v1` when it is not already present. Production requires HTTPS. This URL is public configuration, not a secret. Configure the API server's `CORS_ORIGINS` for the web app origin when using direct browser API requests.

Authentication uses same-origin Next.js route handlers. Set `SESSION_SECRET` on the web server to at least 32 random characters for signing the HTTP-only session cookie. The session and backend refresh-token cookies expire with the backend refresh session.

For password recovery, deploy the password recovery migration and configure the API's email provider and `RECOVERY_WEB_ORIGIN` (the public HTTPS portal origin). Users verify their account email in Account settings before using **Forgot password?**. Reset links expire after 30 minutes. Accounts without a verified email use school-office recovery.

The workspace shown after sign-in is derived from the backend system roles (`ADMIN`, `TEACHER`, `ACCOUNTANT`, `PARENT`), while dashboard navigation is filtered using the backend permissions. The API remains the authority for every data request. `NEXT_PUBLIC_AUTH_MODE` is retained only for the separate admission-form demo/API switch; it no longer changes authentication behavior.

## PWA

The sign-in page advertises `public/manifest.webmanifest`. The installed app opens `/dashboard`. On secure origins, including localhost during development, `PortalWorker` registers workers scoped to `/auth` and `/dashboard`. The install offer lives on `/auth` before login. The worker provides a generic offline navigation response. The legacy `public/sw.js` retires the old root registration and its cache.
