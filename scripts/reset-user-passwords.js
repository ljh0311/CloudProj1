/**
 * Force password reset for a configured list of users (PostgreSQL).
 *
 * Set RESET_USER_EMAILS (comma-separated) or RESET_USER_EMAILS_FILE (JSON array path).
 * Use scripts/reset-users.local.json (gitignored) for a file-based list.
 *
 * Usage: node -r dotenv/config scripts/reset-user-passwords.js
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const { resolveResetEmails } = require('./lib/resolve-reset-emails');

async function resetUserPasswords() {
    if (
        !process.env.DB_HOST ||
        !process.env.DB_USER ||
        !process.env.DB_NAME ||
        process.env.DB_PASSWORD === undefined
    ) {
        console.error('❌ Missing required database environment variables!');
        console.error('Required: DB_HOST, DB_USER, DB_NAME, DB_PASSWORD (may be empty for local trust)');
        process.exit(1);
    }

    const pool = new Pool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT || 5432,
    });

    try {
        console.log('\n🔄 Starting password reset for affected users...\n');

        // Generate secure random passwords for each user
        const crypto = require('crypto');
        const generateSecurePassword = () => {
            return crypto.randomBytes(16).toString('base64').slice(0, 16) + '!@#';
        };

        const results = [];

        const targets = resolveResetEmails();
        for (const email of targets) {
            try {
                // Check if user exists
                const userResult = await pool.query(
                    'SELECT id, name, email FROM users WHERE email = $1',
                    [email]
                );

                if (userResult.rows.length === 0) {
                    console.log(`⚠️  User not found: ${email}`);
                    results.push({ email, status: 'not_found' });
                    continue;
                }

                const user = userResult.rows[0];
                
                // Generate new secure password
                const newPassword = generateSecurePassword();
                const hashedPassword = await bcrypt.hash(newPassword, 12);

                // Update password in database
                await pool.query(
                    'UPDATE users SET password = $1, updated_at = NOW() WHERE email = $2',
                    [hashedPassword, email]
                );

                console.log(`✅ Password reset for: ${email}`);
                console.log(`   New password: ${newPassword}`);
                console.log(`   User ID: ${user.id}`);
                console.log(`   Name: ${user.name}\n`);

                results.push({
                    email,
                    status: 'reset',
                    newPassword,
                    userId: user.id
                });

            } catch (error) {
                console.error(`❌ Error resetting password for ${email}:`, error.message);
                results.push({ email, status: 'error', error: error.message });
            }
        }

        // Summary
        console.log('\n📊 Summary:');
        console.log('─'.repeat(50));
        const reset = results.filter(r => r.status === 'reset').length;
        const notFound = results.filter(r => r.status === 'not_found').length;
        const errors = results.filter(r => r.status === 'error').length;

        console.log(`✅ Successfully reset: ${reset}`);
        console.log(`⚠️  Not found: ${notFound}`);
        console.log(`❌ Errors: ${errors}`);

        if (reset > 0) {
            console.log('\n⚠️  IMPORTANT: Save these passwords securely and notify users!');
            console.log('   Users will need to change their passwords after first login.\n');
        }

    } catch (error) {
        console.error('❌ Fatal error:', error);
        process.exit(1);
    } finally {
        await pool.end();
    }
}

// Run the script
resetUserPasswords().catch(console.error);

