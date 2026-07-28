const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

async function createTestUser() {
    // Require environment variables - no fallbacks for security
    if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_PASSWORD || !process.env.DB_NAME) {
        console.error('❌ Missing required database environment variables!');
        console.error('Required: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME');
        console.error('Please set these in your .env file');
        process.exit(1);
    }
    
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        // Test user credentials
        // Use TEST_USER_PASSWORD from environment, or generate a random one
        const testPassword = process.env.TEST_USER_PASSWORD || require('crypto').randomBytes(12).toString('base64').slice(0, 16);
        
        const testUser = {
            id: uuidv4(),
            name: 'Test User',
            email: 'test@example.com',
            password: await bcrypt.hash(testPassword, 12),
            role: 'admin'  // Making it admin so we can test admin features too
        };

        // Check if user already exists
        const [existingUser] = await connection.execute(
            'SELECT id FROM users WHERE email = ?',
            [testUser.email]
        );

        if (existingUser.length > 0) {
            console.log('Test user already exists');
            return;
        }

        // Create the test user
        const [result] = await connection.execute(
            'INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
            [testUser.id, testUser.name, testUser.email, testUser.password, testUser.role]
        );

        console.log('✅ Test user created successfully');
        console.log('Email:', testUser.email);
        console.log('Password:', testPassword);
        if (!process.env.TEST_USER_PASSWORD) {
            console.log('⚠️ Note: Random password generated. Set TEST_USER_PASSWORD to use a specific password.');
        }

    } catch (error) {
        console.error('Error creating test user:', error);
    } finally {
        await connection.end();
    }
}

createTestUser().catch(console.error); 