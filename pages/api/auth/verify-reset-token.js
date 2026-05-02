import { executeQuery } from '../../../lib/postgres';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        res.setHeader('Allow', ['GET']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }

    try {
        const { token } = req.query;

        if (!token) {
            return res.status(400).json({ valid: false, error: 'Token is required' });
        }

        // Check if token exists and is valid
        const result = await executeQuery(
            `SELECT prt.*, u.email 
             FROM password_reset_tokens prt
             JOIN users u ON prt.user_id = u.id
             WHERE prt.token = $1 AND prt.expires_at > CURRENT_TIMESTAMP`,
            [token]
        );

        if (!result.success || !result.data || result.data.length === 0) {
            return res.status(200).json({ valid: false });
        }

        return res.status(200).json({ 
            valid: true,
            email: result.data[0].email
        });
    } catch (error) {
        console.error('Verify reset token error:', error);
        return res.status(500).json({ 
            valid: false,
            error: 'Failed to verify token',
            message: error.message
        });
    }
}

