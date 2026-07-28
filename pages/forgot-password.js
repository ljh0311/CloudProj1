import { useState } from 'react';
import { useRouter } from 'next/router';
import { Box, Container } from '@chakra-ui/react';
import Head from 'next/head';
import AnimatedBackground from '../components/AnimatedBackground';
import { useToast } from '@chakra-ui/react';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const router = useRouter();
    const toast = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!email) {
            toast({
                title: 'Email Required',
                description: 'Please enter your email address',
                status: 'error',
                duration: 3000,
                isClosable: true,
            });
            return;
        }

        setIsLoading(true);

        try {
            const res = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to send reset email');
            }

            setIsSubmitted(true);
            toast({
                title: 'Reset Link Sent',
                description: 'If an account exists with this email, you will receive a password reset link.',
                status: 'success',
                duration: 5000,
                isClosable: true,
            });
        } catch (error) {
            console.error('Forgot password error:', error);
            toast({
                title: 'Error',
                description: error.message || 'Failed to send reset email. Please try again.',
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <Head>
                <title>Forgot Password | KAPPY</title>
                <meta name="description" content="Reset your KAPPY account password" />
            </Head>

            <Box position="relative" minH="100vh" bg="black" overflow="hidden">
                <AnimatedBackground />
                
                <Box position="relative" zIndex={1} display="flex" alignItems="center" justifyContent="center" minH="100vh" px={4}>
                    <div className="container">
                        <style jsx>{`
                            .container {
                                width: 400px;
                                max-width: 90vw;
                                position: relative;
                                border-radius: 10px;
                                overflow: hidden;
                                color: white;
                                box-shadow: 1.5px 1.5px 3px #0e0e0e, -1.5px -1.5px 3px rgb(95 94 94 / 25%), inset 0px 0px 0px #0e0e0e, inset 0px -0px 0px #5f5e5e;
                                padding: 2.5em;
                            }

                            .title {
                                text-align: center;
                                font-weight: 700;
                                font-size: 2.2em;
                                margin-bottom: 10px;
                            }

                            .description {
                                text-align: center;
                                font-size: 0.9em;
                                color: #b0b0b0;
                                margin-bottom: 30px;
                            }

                            .form_control {
                                width: 100%;
                                position: relative;
                                overflow: hidden;
                                margin-bottom: 20px;
                            }

                            .label {
                                position: absolute;
                                top: 50%;
                                left: 10px;
                                transition: transform ease 0.2s;
                                transform: translate(0%, -50%);
                                font-size: 0.75em;
                                user-select: none;
                                pointer-events: none;
                                color: #b0b0b0;
                            }

                            .input {
                                width: 100%;
                                background-color: transparent;
                                border: none;
                                outline: none;
                                color: #fff;
                                padding: 0.75rem;
                                font-size: 0.9rem;
                                border-radius: 8px;
                                transition: box-shadow ease 0.2s;
                                box-shadow: 0px 0px 0px #0e0e0e, 0px 0px 0px rgb(95 94 94 / 25%), inset 1.5px 1.5px 3px #0e0e0e, inset -1.5px -1.5px 3px #5f5e5e;
                            }

                            .input:focus,
                            .input:valid {
                                box-shadow: 0px 0px 0px #0e0e0e, 0px 0px 0px rgb(95 94 94 / 25%), inset 3px 3px 4px #0e0e0e, inset -3px -3px 4px #5f5e5e;
                            }

                            .input:focus + .label,
                            .input:valid + .label {
                                transform: translate(-150%, -50%);
                            }

                            button {
                                width: 100%;
                                background-color: transparent;
                                border: none;
                                outline: none;
                                color: #fff;
                                padding: 0.75rem;
                                font-size: 0.9rem;
                                font-weight: 600;
                                border-radius: 8px;
                                transition: box-shadow ease 0.1s;
                                box-shadow: 1.5px 1.5px 3px #0e0e0e, -1.5px -1.5px 3px rgb(95 94 94 / 25%), inset 0px 0px 0px #0e0e0e, inset 0px -0px 0px #5f5e5e;
                                cursor: pointer;
                                margin-top: 10px;
                            }

                            button:active {
                                box-shadow: 0px 0px 0px #0e0e0e, 0px 0px 0px rgb(95 94 94 / 25%), inset 3px 3px 4px #0e0e0e, inset -3px -3px 4px #5f5e5e;
                            }

                            button:disabled {
                                opacity: 0.6;
                                cursor: not-allowed;
                            }

                            .bottom_text {
                                font-size: 0.65em;
                                text-align: center;
                                margin-top: 20px;
                            }

                            .bottom_text .link {
                                font-weight: 700;
                                cursor: pointer;
                                color: #fff;
                                text-decoration: underline;
                            }

                            .success_message {
                                text-align: center;
                                color: #4ade80;
                                font-size: 0.9em;
                                margin-bottom: 20px;
                                padding: 15px;
                                border-radius: 8px;
                                background-color: rgba(74, 222, 128, 0.1);
                            }

                            @media (max-width: 480px) {
                                .container {
                                    width: 320px;
                                    padding: 1.5em 2em;
                                }
                                
                                .title {
                                    font-size: 1.8em;
                                }
                            }
                        `}</style>

                        <form onSubmit={handleSubmit}>
                            <span className="title">Forgot Password</span>
                            <p className="description">
                                Enter your email address and we&apos;ll send you a link to reset your password.
                            </p>

                            {isSubmitted ? (
                                <div className="success_message">
                                    <p>If an account exists with this email, you will receive a password reset link.</p>
                                    <p style={{ marginTop: '10px', fontSize: '0.85em' }}>
                                        Please check your email and click the link to reset your password.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="form_control">
                                        <input 
                                            type="email" 
                                            className="input" 
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required 
                                        />
                                        <label className="label">Email</label>
                                    </div>
                                    <button type="submit" disabled={isLoading}>
                                        {isLoading ? 'Sending...' : 'Send Reset Link'}
                                    </button>
                                </>
                            )}

                            <span className="bottom_text">
                                Remember your password?{' '}
                                <span className="link" onClick={() => router.push('/auth')}>
                                    Sign In
                                </span>
                            </span>
                        </form>
                    </div>
                </Box>
            </Box>
        </>
    );
}

