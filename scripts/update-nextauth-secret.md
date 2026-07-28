# How to Update NextAuth Secret

## Step 1: Generate New Secret

### Option A: Using the provided script
```bash
node scripts/generate-nextauth-secret.js
```

### Option B: Using Node.js directly
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Option C: Using OpenSSL (Linux/Mac)
```bash
openssl rand -base64 32
```

## Step 2: Update Environment Variables

### Development (.env.local)
```env
NEXTAUTH_SECRET=your_new_secret_here
```

### Production
Update in your production environment:
- AWS Systems Manager Parameter Store
- EC2 instance environment variables
- CI/CD pipeline secrets
- Docker environment variables

## Step 3: Restart Application

After updating the secret, restart your application:

```bash
# Development
npm run dev

# Production (PM2)
pm2 restart kappy

# Production (Docker)
docker-compose restart
```

## Step 4: Verify

Check that the new secret is being used:
```bash
node -r dotenv/config scripts/check-auth-config.js
```

## Important Notes

⚠️ **All existing user sessions will be invalidated** when you change the NextAuth secret. Users will need to log in again.

✅ **Best Practice**: Rotate secrets periodically (every 90 days) or immediately after any security incident.

