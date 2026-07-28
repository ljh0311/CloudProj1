import { Box, Container } from '@chakra-ui/react';
import Head from 'next/head';
import NextLink from 'next/link';
import AnimatedBackground from '../components/AnimatedBackground';
import AnimatedAuthForm from '../components/AnimatedAuthForm';

export default function Auth() {

    return (
        <>
            <Head>
                <title>Login | KAPPY</title>
                <meta name="description" content="Login to your KAPPY account" />
            </Head>

            <Box position="relative" minH="100vh" bg="black" overflow="hidden">
                {/* Navbar inserted here */}
                <Box as="nav" width="100%" px={6} py={4} position="relative" zIndex={2}>
                    <Box
                        mx="auto"
                        maxW="container.lg"
                        display="flex"
                        alignItems="center"
                        justifyContent="space-between"
                    >
                        <Box fontWeight="bold" fontSize="2xl" color="white" letterSpacing="wider">
                            KAPPY
                        </Box>
                        {/* Home Button */}
                        <Box as={NextLink} href="/" style={{ textDecoration: 'none' }}>
                            <Box
                                as="button"
                                bg="white"
                                color="black"
                                px={4}
                                py={2}
                                borderRadius="md"
                                fontWeight="medium"
                                _hover={{ bg: "gray.200" }}
                                transition="background 0.2s"
                            >
                                Home
                            </Box>
                        </Box>
                    </Box>
                </Box>

                <AnimatedBackground />

                <Box position="relative" zIndex={1} display="flex" alignItems="center" justifyContent="center" minH="100vh" px={4}>
                    <AnimatedAuthForm />
                </Box>
            </Box>
        </>
    );
} 