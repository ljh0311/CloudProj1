# Security — repository status and operations

This document replaces prior incident-specific guides. It does **not** list credentials or infrastructure hostnames. If anything was ever committed to git history, treat those values as compromised until you rotate them.

## Safeguards in this repo

- **`.env` and variants** are listed in `.gitignore`; copy from **`.env.example`** only.
- **`ecosystem.config.js`** loads configuration from the environment (via `dotenv` and `process.env`); do not add secrets back into that file.
- **Data files** such as `data/users.json` are gitignored; prefer `data/users.example.json` for structure only.
- **Scripts** (`scripts/check-auth-config.js`, `scripts/create-test-user.js`, and related DB scripts) require env vars instead of hardcoded database passwords.

## You must still do (operations / AWS)

Complete these outside git if they apply to your deployment:

1. **RDS** — Change the master user password in the AWS RDS console; update `DB_PASSWORD` (or equivalent) in every environment; restart the app.
2. **NextAuth** — Set a new `NEXTAUTH_SECRET` (e.g. `node scripts/generate-nextauth-secret.js`); restart; expect all sessions to sign out.
3. **Application users** — If plaintext or weak passwords were ever exposed, run `node -r dotenv/config scripts/reset-user-passwords.js` (or your own reset flow) and notify users.
4. **AWS** — Review RDS and EC2 security groups (no `0.0.0.0/0` on the DB port unless intentional); review CloudTrail for unusual API activity; use encryption and backups per your org policy.
5. **Git history** — Removing sensitive blobs from history requires `git filter-repo` (or similar) and a coordinated force-push; secret scanners only see the current tree. Prefer rotation over relying on history rewrite alone.

## Optional hardening

- Install **git-secrets** (or TruffleHog / platform secret scanning) and register AWS-style patterns; add project-specific banned patterns **without** embedding real leaked strings in docs.
- Run `npm run check-env` (or your env check script) after deploys.

## Script fixes (detail)

See `scripts/SECURITY-FIXES-SUMMARY.md` for which scripts were changed to use environment variables (that file intentionally avoids repeating old literals).

---

*Last updated: 2026-05-02*
