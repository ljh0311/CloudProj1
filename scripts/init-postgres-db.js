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

async function initDatabase() {
    const client = await pool.connect();
    
    try {
        console.log('Connected to PostgreSQL database');
        
        // Create tables
        await client.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(50) DEFAULT 'customer',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        await client.query(`
            CREATE TABLE IF NOT EXISTS products (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                category VARCHAR(100),
                image TEXT,
                material VARCHAR(100),
                description TEXT,
                size_s_stock INTEGER DEFAULT 0,
                size_m_stock INTEGER DEFAULT 0,
                size_l_stock INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        await client.query(`
            CREATE TABLE IF NOT EXISTS orders (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id),
                order_number VARCHAR(100) UNIQUE NOT NULL,
                items JSONB NOT NULL,
                subtotal DECIMAL(10,2) NOT NULL,
                tax DECIMAL(10,2) DEFAULT 0,
                shipping DECIMAL(10,2) DEFAULT 0,
                total DECIMAL(10,2) NOT NULL,
                status VARCHAR(50) DEFAULT 'pending',
                shipping_address JSONB,
                billing_address JSONB,
                payment_method JSONB,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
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
        
        console.log('Database tables created successfully');
        
        // Insert sample data
        const sampleProducts = [
            {
                name: 'Vintage Rock Band Tee',
                price: 29.99,
                category: 'Band Tees',
                image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
                material: '100% Cotton',
                description: 'Classic vintage rock band t-shirt with authentic distressed look',
                size_s_stock: 5,
                size_m_stock: 8,
                size_l_stock: 3
            },
            {
                name: 'Retro Graphic Tee',
                price: 24.99,
                category: 'Graphic Tees',
                image: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=400',
                material: '100% Cotton',
                description: 'Vintage graphic t-shirt with retro design',
                size_s_stock: 3,
                size_m_stock: 6,
                size_l_stock: 4
            }
        ];
        
        for (const product of sampleProducts) {
            await client.query(`
                INSERT INTO products (name, price, category, image, material, description, size_s_stock, size_m_stock, size_l_stock)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                ON CONFLICT DO NOTHING
            `, [
                product.name, product.price, product.category, product.image,
                product.material, product.description, product.size_s_stock,
                product.size_m_stock, product.size_l_stock
            ]);
        }
        
        console.log('Sample data inserted successfully');
        
    } catch (error) {
        console.error('Error initializing database:', error);
        throw error;
    } finally {
        client.release();
        await pool.end();
    }
}

initDatabase().then(() => {
    console.log('Database initialization completed');
    process.exit(0);
}).catch((error) => {
    console.error('Database initialization failed:', error);
    process.exit(1);
});
