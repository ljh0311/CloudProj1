/**
 * Generate NextAuth Secret
 * 
 * This script generates a secure random secret for NextAuth.
 * Use this secret in your .env file as NEXTAUTH_SECRET
 * 
 * Usage: node scripts/generate-nextauth-secret.js
 */

const crypto = require('crypto');

function generateSecret() {
    return crypto.randomBytes(32).toString('base64');
}

const secret = generateSecret();

console.log('\n🔑 Generated NextAuth Secret:\n');
console.log(secret);
console.log('\n📝 Add this to your .env file:');
console.log(`NEXTAUTH_SECRET=${secret}\n`);
console.log('⚠️  IMPORTANT:');
console.log('   - Keep this secret secure');
console.log('   - Never commit it to git');
console.log('   - Update it in all environments (dev, staging, production)');
console.log('   - After updating, restart your application\n');

