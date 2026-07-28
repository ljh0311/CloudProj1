import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Box } from '@chakra-ui/react';
import Head from 'next/head';
import AnimatedBackground from '../components/AnimatedBackground';
import { useToast } from '@chakra-ui/react';

export default function ResetPassword() {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isValidToken, setIsValidToken] = useState(null);
    const [errors, setErrors] = useState({});
    const router = useRouter();
    const { token } = router.query;
    const toast = useToast();

    useEffect(() => {
        if (token) {
            // Verify token is valid
            fetch(`/api/auth/verify-reset-token?token=${token}`)
                .then(res => res.json())
                .then(data => {
                    setIsValidToken(data.valid || false);
                    if (!data.valid) {
                        toast({
                            title: 'Invalid Token',
                            description: 'This password reset link is invalid or has expired.',
                            status: 'error',
                            duration: 5000,
                            isClosable: true,
                        });
                    }
                })
                .catch(() => {
                    setIsValidToken(false);
                });
        }
    }, [token, toast]);

    const validateForm = () => {
        const newErrors = {};
        if (!password) {
            newErrors.password = 'Password is required';
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) return;

        setIsLoading(true);

        try {
            const res = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    token,
                    password 
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to reset password');
            }

            toast({
                title: 'Password Reset Successful',
                description: 'Your password has been reset. You can now sign in with your new password.',
                status: 'success',
                duration: 5000,
                isClosable: true,
            });

            setTimeout(() => {
                router.push('/auth');
            }, 2000);
        } catch (error) {
            console.error('Reset password error:', error);
            toast({
                title: 'Error',
                description: error.message || 'Failed to reset password. Please try again.',
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (isValidToken === null) {
        return (
            <>
                <Head>
                    <title>Reset Password | KAPPY</title>
                </Head>
                <Box position="relative" minH="100vh" bg="black" overflow="hidden">
                    <AnimatedBackground />
                    <Box position="relative" zIndex={1} display="flex" alignItems="center" justifyContent="center" minH="100vh" px={4}>
                        <div style={{ color: 'white' }}>Verifying reset token...</div>
                    </Box>
                </Box>
            </>
        );
    }

    if (isValidToken === false) {
        return (
            <>
                <Head>
                    <title>Invalid Token | KAPPY</title>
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
                                    text-align: center;
                                }
                                .title {
                                    font-weight: 700;
                                    font-size: 2.2em;
                                    margin-bottom: 20px;
                                }
                                .link {
                                    font-weight: 700;
                                    cursor: pointer;
                                    color: #fff;
                                    text-decoration: underline;
                                    margin-top: 20px;
                                    display: inline-block;
                                }
                            `}</style>
                            <span className="title">Invalid Token</span>
                            <p>This password reset link is invalid or has expired.</p>
                            <span className="link" onClick={() => router.push('/forgot-password')}>
                                Request a new reset link
                            </span>
                        </div>
                    </Box>
                </Box>
            </>
        );
    }

    return (
        <>
            <Head>
                <title>Reset Password | KAPPY</title>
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

                            .error-message {
                                color: #ff6b6b;
                                font-size: 0.6em;
                                margin-top: 5px;
                                text-align: left;
                                width: 100%;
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
                            <span className="title">Reset Password</span>
                            
                            <div className="form_control">
                                <input 
                                    type="password" 
                                    className="input" 
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        if (errors.password) setErrors({ ...errors, password: '' });
                                    }}
                                    required 
                                />
                                <label className="label">New Password</label>
                                {errors.password && <div className="error-message">{errors.password}</div>}
                            </div>
                            
                            <div className="form_control">
                                <input 
                                    type="password" 
                                    className="input" 
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                                    }}
                                    required 
                                />
                                <label className="label">Confirm Password</label>
                                {errors.confirmPassword && <div className="error-message">{errors.confirmPassword}</div>}
                            </div>
                            
                            <button type="submit" disabled={isLoading}>
                                {isLoading ? 'Resetting...' : 'Reset Password'}
                            </button>
                        </form>
                    </div>
                </Box>
            </Box>
        </>
    );
}

