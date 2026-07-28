// Database Error Handler Utility
// Provides consistent error handling and user-friendly messages for database operations

export class DatabaseError extends Error {
    constructor(message, code, details = {}, suggestion = '') {
        super(message);
        this.name = 'DatabaseError';
        this.code = code;
        this.details = details;
        this.suggestion = suggestion;
        this.timestamp = new Date().toISOString();
    }
}

export function handleDatabaseError(error, operation = 'database operation') {
    console.error(`Database error during ${operation}:`, {
        message: error.message,
        code: error.code,
        details: error.details,
        timestamp: new Date().toISOString()
    });

    // Return user-friendly error response
    return {
        success: false,
        error: `Failed to ${operation}`,
        details: {
            code: error.code || 'UNKNOWN_ERROR',
            message: error.message,
            suggestion: error.suggestion || getDefaultSuggestion(error.code)
        },
        timestamp: new Date().toISOString()
    };
}

export function getDefaultSuggestion(errorCode) {
    const suggestions = {
        'ECONNREFUSED': 'PostgreSQL server is not running. Please start the database service.',
        'ENOTFOUND': 'Database host not found. Check your DB_HOST configuration.',
        '28P01': 'Authentication failed. Verify your database username and password.',
        '3D000': 'Database does not exist. Run "npm run init-db" to create the database.',
        '42501': 'Insufficient privileges. Check your database user permissions.',
        'POOL_NOT_INITIALIZED': 'Database connection not configured. Check your .env file.',
        'UNKNOWN_ERROR': 'An unexpected database error occurred. Please try again.',
        'TIMEOUT': 'Database operation timed out. Please try again.',
        'CONNECTION_LIMIT': 'Too many database connections. Please wait and try again.'
    };

    return suggestions[errorCode] || suggestions['UNKNOWN_ERROR'];
}

export function validateDatabaseConfig() {
    const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_NAME'];
    const missing = requiredEnvVars.filter(varName => !process.env[varName]);
    
    if (missing.length > 0) {
        throw new DatabaseError(
            `Missing required database configuration: ${missing.join(', ')}`,
            'MISSING_CONFIG',
            { missing },
            'Please check your .env file and ensure all required database variables are set.'
        );
    }

    return true;
}

export function createErrorResponse(error, operation = 'database operation') {
    if (error instanceof DatabaseError) {
        return handleDatabaseError(error, operation);
    }

    // Handle generic errors
    return {
        success: false,
        error: `Failed to ${operation}`,
        details: {
            code: 'UNKNOWN_ERROR',
            message: error.message,
            suggestion: 'Please check your database configuration and try again.'
        },
        timestamp: new Date().toISOString()
    };
}

// Middleware for API routes to handle database errors
export function withDatabaseErrorHandling(handler) {
    return async (req, res) => {
        try {
            return await handler(req, res);
        } catch (error) {
            console.error('Unhandled database error:', error);
            
            const errorResponse = createErrorResponse(error, 'process request');
            
            return res.status(500).json(errorResponse);
        }
    };
}

// Utility to check database health
export async function checkDatabaseHealth() {
    try {
        const { testConnection } = await import('../lib/postgres');
        const result = await testConnection();
        
        return {
            healthy: result.success,
            message: result.success ? 'Database connection healthy' : 'Database connection failed',
            details: result.details || {},
            timestamp: new Date().toISOString()
        };
    } catch (error) {
        return {
            healthy: false,
            message: 'Database health check failed',
            details: { error: error.message },
            timestamp: new Date().toISOString()
        };
    }
}
