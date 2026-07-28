# Security fixes summary — scripts folder

## Fixed issues

Sensitive literals were removed from scripts; configuration comes from environment variables.

### 1. **check-deployment.js**

**Issue**: Hardcoded public server IP for deployment checks.

**Fix**: Reads `PUBLIC_IP` or `EC2_PUBLIC_IP`, can derive from `NEXT_PUBLIC_API_URL`, and may use EC2 instance metadata when available. Fails with a clear message if nothing is configured.

**Environment (when needed):**

```env
PUBLIC_IP=your_public_ip_here
# or
EC2_PUBLIC_IP=your_public_ip_here
```

### 2. **init-db.js**

**Issue**: Hardcoded admin password for bootstrap.

**Fix**: Requires `ADMIN_PASSWORD`; skips admin creation with a warning if unset. Uses bcrypt (12 rounds).

### 3. **migrate-db.js**

**Issue**: Same class of hardcoded admin password.

**Fix**: Same as init-db — `ADMIN_PASSWORD` required for that path.

### 4. **hash-passwords.js**

**Issue**: Hardcoded admin password in `resetAdminPassword()`.

**Fix**: Uses `ADMIN_PASSWORD` from the environment; skips reset if unset.

### 5. **create-test-user.js**

**Issue**: Hardcoded test password.

**Fix**: Uses `TEST_USER_PASSWORD` if set; otherwise generates a random password and prints it once.

### 6. **deploy.sh**

**Issue**: Hardcoded instance IPs and IDs in health check and output.

**Fix**: Uses `HEALTHCHECK_URL`, or EC2 metadata public IP, or `http://127.0.0.1:3000/api/health` as fallback.

### 7. **reset-user-passwords.js**

**Issue**: Hardcoded email list in source.

**Fix**: Targets come from `RESET_USER_EMAILS` or `RESET_USER_EMAILS_FILE` (see `scripts/reset-users.example.json`). Use gitignored `scripts/reset-users.local.json` for real lists.

## Environment templates

See repository `.env.example` for variable names (placeholders only).

## Verification

Search the tree for accidental credentials (adjust patterns to your naming):

```bash
git grep -nE "DB_PASSWORD|MYSQL_PASSWORD|NEXTAUTH_SECRET" -- "*.js" "*.ts" "*.tsx" "*.json" || true
```

Inspect matches — values should read from `process.env` only, not string literals.

## Script usage examples

Initialize with admin (local / controlled environment only):

```bash
node -r dotenv/config scripts/init-db.js
```

Ensure `ADMIN_PASSWORD` and database variables are set in `.env` first.

---

*Do not add real passwords, hosts, or keys to this file.*
