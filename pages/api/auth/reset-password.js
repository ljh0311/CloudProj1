import bcrypt from 'bcryptjs';
import { executeQuery } from '../../../lib/postgres';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', ['POST']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }

    try {
        const { token, password } = req.body;

        if (!token || !password) {
            return res.status(400).json({ error: 'Token and password are required' });
        }

        // Validate password strength
        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters long' });
        }

        // Verify token and get user
        const tokenResult = await executeQuery(
            `SELECT prt.user_id, prt.expires_at, u.email
             FROM password_reset_tokens prt
             JOIN users u ON prt.user_id = u.id
             WHERE prt.token = $1 AND prt.expires_at > CURRENT_TIMESTAMP`,
            [token]
        );

        if (!tokenResult.success || !tokenResult.data || tokenResult.data.length === 0) {
            return res.status(400).json({ error: 'Invalid or expired reset token' });
        }

        const userId = tokenResult.data[0].user_id;

        // Hash new password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Update user password
        const updateResult = await executeQuery(
            `UPDATE users 
             SET password = $1, updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [hashedPassword, userId]
        );

        if (!updateResult.success) {
            console.error('Failed to update password:', updateResult.error);
            return res.status(500).json({ error: 'Failed to reset password' });
        }

        // Delete used token
        await executeQuery(
            'DELETE FROM password_reset_tokens WHERE token = $1',
            [token]
        );

        return res.status(200).json({ 
            success: true,
            message: 'Password has been reset successfully'
        });
    } catch (error) {
        console.error('Reset password error:', error);
        return res.status(500).json({ 
            error: 'Failed to reset password',
            message: error.message
        });
    }
}

