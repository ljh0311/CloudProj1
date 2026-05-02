import { getUserByEmail } from '../../../lib/db-service-postgres';
import { executeQuery } from '../../../lib/postgres';
import crypto from 'crypto';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', ['POST']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }

    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        // Check if user exists
        const userResult = await getUserByEmail(email.toLowerCase());
        
        // For security, always return success even if user doesn't exist
        // This prevents email enumeration attacks
        if (!userResult.success || !userResult.data) {
            // Still return success to prevent email enumeration
            return res.status(200).json({ 
                success: true,
                message: 'If an account exists with this email, you will receive a password reset link.'
            });
        }

        const user = userResult.data;

        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 1); // Token expires in 1 hour

        // Store reset token in database
        const tokenResult = await executeQuery(
            `INSERT INTO password_reset_tokens (user_id, token, expires_at)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id) 
             DO UPDATE SET token = $2, expires_at = $3, created_at = CURRENT_TIMESTAMP`,
            [user.id, resetToken, expiresAt]
        );

        if (!tokenResult.success) {
            console.error('Failed to store reset token:', tokenResult.error);
            return res.status(500).json({ error: 'Failed to generate reset token' });
        }

        // In a production environment, you would send an email here
        // For development, we'll log the reset link
        const resetLink = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
        
        console.log('Password reset link for', email, ':', resetLink);
        
        // TODO: Send email with reset link
        // Example:
        // await sendEmail({
        //     to: email,
        //     subject: 'Reset Your Password',
        //     html: `Click <a href="${resetLink}">here</a> to reset your password. This link expires in 1 hour.`
        // });

        return res.status(200).json({ 
            success: true,
            message: 'If an account exists with this email, you will receive a password reset link.',
            // In development, include the reset link for testing
            ...(process.env.NODE_ENV === 'development' && { resetLink })
        });
    } catch (error) {
        console.error('Forgot password error:', error);
        return res.status(500).json({ 
            error: 'Failed to process password reset request',
            message: error.message
        });
    }
}

