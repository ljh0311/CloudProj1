# Dev log

## 2026-08-28 — Final ship and archive

**Progress**
- Completed: Pushed final session work to `main` (auth UI, security scripts, editorial navbar).
- Completed: Documented project deprecation; GitHub repository archived (read-only).
- Remaining: No active development planned; e-commerce scope on hold.

**Implementation**
- Behavior: README carries an archived-project notice at the top; repo is read-only on GitHub.
- Key paths: `README.md`, `docs/dev-log.md`
- Config/env: none

**Verification**
- `git log origin/main..HEAD` → empty after push
- `gh repo view --json isArchived` → `true`

## 2026-08-28 — Auth, security scripts, navbar (final feature slice)

**Progress**
- Completed: Password reset screens and sign-in entrypoint (`pages/auth.js`, `forgot-password.js`, `reset-password.js`).
- Completed: Operational script hardening and reset tooling (`scripts/`, `SECURITY.md`).
- Completed: Editorial navbar redesign with mobile drawer (`components/Navbar.js`).

**Implementation**
- Auth: Forgot/reset password flows wired to existing API; sign-in uses `NextLink` for internal routes.
- Security: Env-based secrets in scripts; postgres init and reset helpers under `scripts/lib/`.
- Navbar: Uppercase nav links, brand block, slide-in mobile menu.

**Verification**
- `npm run lint` on touched auth/nav files → passed

## 2026-07-28 — Fix sharp / libvips Dependabot alert (GHSA-f88m-g3jw-g9cj)

**Progress**
- Completed: Forced patched `sharp@0.35.3` (libvips 8.18.3) via npm `overrides` so the transitive Next.js dependency no longer resolves to vulnerable `<0.35.0`.

**Implementation**
- Behavior: Image-optimization native stack upgrades with Next still on `sharp ^0.34.x`; override pins `0.35.3` until Next declares a patched range.
- Key paths: `package.json` (`overrides.sharp`), `package-lock.json`
- Config/env: none

**Verification**
- `npm ls sharp` → `sharp@0.35.3 overridden`
- `node -e "console.log(require('sharp').versions)"` → `sharp: 0.35.3`, `vips: 8.18.3`
- `npm audit` → no GHSA-f88m / sharp libvips CVEs

## 2026-07-28 — Restore shop product loading without PostgreSQL

**Progress**
- Completed: Reconciled the products API and shop UI so `/shop` and `/product/[id]` continue working when PostgreSQL is unavailable, using local product data and browser caching as temporary fallbacks.
- Completed: Fixed unreadable native dropdown options in shop filters and matching admin dashboard selects on Windows/native popups.
- Remaining: Admin/product creation flows still rely on live backend persistence and were not broadened into offline-capable writes.

**Implementation**
- Behavior: `GET /api/products` now prefers PostgreSQL but falls back to `data/products.json`; `GET /api/products?id=...` also falls back to the local dataset so product detail pages do not fail on the same outage.
- Behavior: `pages/shop.js` caches successful product responses in `localStorage`, uses cached/local seeded products when fetches fail, and shows a fallback notice when local data is being used.
- Behavior: Native `<option>` rows now force dark-on-light colors where the popup renderer ignored the themed select colors.
- Key paths: `pages/api/products.js`, `pages/shop.js`, `utils/shopProductCache.js`, `pages/admin/dashboard.js`, `utils/databaseErrorHandler.js`
- Config/env: none

**Verification**
- `npm run lint -- --file pages/api/products.js --file pages/shop.js --file utils/shopProductCache.js --file pages/product/[id].js` → passed
- `npm run lint -- --file pages/shop.js --file pages/admin/dashboard.js` → passed
- `GET /api/products` → `200` with `source: "local-fallback"`
- `GET /api/products?id=1` → `200`
- `GET /shop` → `200`
- `GET /product/1` → `200`
