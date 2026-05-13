import { testConnection } from '../lib/postgres';

function suggestionForCode(code) {
    switch (code) {
        case 'ECONNREFUSED':
            return 'PostgreSQL server is not running. Start the database service.';
        case 'ENOTFOUND':
            return 'Database host could not be resolved. Check DB_HOST in your environment.';
        case '28P01':
            return 'Authentication failed. Verify DB_USER and DB_PASSWORD.';
        case '3D000':
            return 'Database does not exist. Run npm run init-db or create the database.';
        case '42501':
            return 'Insufficient privileges. Grant the database user required permissions.';
        case 'POOL_NOT_INITIALIZED':
            return 'Check database configuration and ensure PostgreSQL is running.';
        default:
            return 'Check your database configuration and ensure PostgreSQL is properly set up.';
    }
}

export function createErrorResponse(error, actionContext = 'complete request') {
    const err = error instanceof Error ? error : new Error(String(error));
    const code = err.code || err.details?.code;
    return {
        success: false,
        error: `Failed to ${actionContext}`,
        details: {
            code: code || 'UNKNOWN',
            message: err.message,
            suggestion: err.details?.suggestion || suggestionForCode(code),
        },
        timestamp: new Date().toISOString(),
    };
}

export function withDatabaseErrorHandling(handler) {
    return async (req, res) => {
        try {
            return await handler(req, res);
        } catch (error) {
            console.error('Database API error:', error);
            const body = createErrorResponse(error, 'process request');
            return res.status(500).json(body);
        }
    };
}

export async function checkDatabaseHealth() {
    const result = await testConnection();
    if (result.success) {
        return {
            healthy: true,
            message: result.message || 'Database connection healthy',
            details: result.config || {},
        };
    }
    return {
        healthy: false,
        message: result.error || 'Database connection unhealthy',
        details: result.details || {},
    };
}
