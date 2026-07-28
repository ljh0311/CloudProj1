import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

function assertDbEnv() {
    for (const key of ['DB_HOST', 'DB_USER', 'DB_NAME']) {
        const v = process.env[key];
        if (v === undefined || v === null || String(v).trim() === '') {
            console.error(`Missing or empty required env: ${key}`);
            process.exit(1);
        }
    }
    if (process.env.DB_PASSWORD === undefined) {
        console.error(
            'DB_PASSWORD must be set (use DB_PASSWORD= in .env for empty local password).'
        );
        process.exit(1);
    }
}
assertDbEnv();

const config = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'kappy_db',
    port: parseInt(process.env.DB_PORT || '5432'),
    ssl: false
};

const pool = new Pool(config);

async function addPasswordResetTable() {
    const client = await pool.connect();
    
    try {
        console.log('Connected to PostgreSQL database');
        
        // Create password_reset_tokens table
        await client.query(`
            CREATE TABLE IF NOT EXISTS password_reset_tokens (
                id SERIAL PRIMARY KEY,
                user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                token VARCHAR(255) UNIQUE NOT NULL,
                expires_at TIMESTAMP NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Create index on token for faster lookups
        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_token 
            ON password_reset_tokens(token)
        `);
        
        // Create index on expires_at for cleanup
        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_expires_at 
            ON password_reset_tokens(expires_at)
        `);
        
        console.log('Password reset tokens table created successfully');
        
    } catch (error) {
        console.error('Error adding password reset table:', error);
        throw error;
    } finally {
        client.release();
        await pool.end();
    }
}

addPasswordResetTable().then(() => {
    console.log('Migration completed');
    process.exit(0);
}).catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
});

