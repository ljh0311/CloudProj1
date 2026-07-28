// Chakra UI Components
import {
  Avatar,
  Badge,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  HStack,
  IconButton,
  LinkBox,
  LinkOverlay,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Stack,
  Text,
  VStack,
  useDisclosure,
} from '@chakra-ui/react';

// Icons and Third-party Components
import { ChevronDownIcon, ChevronRightIcon, HamburgerIcon } from '@chakra-ui/icons';
import { FaShoppingCart, FaUser } from 'react-icons/fa';
import NextLink from 'next/link';
import { useSession, signOut } from 'next-auth/react';

// Custom Components and Hooks
import Logo from './Logo';
import { useCart } from './CartContext';
import { useState } from 'react';

const desktopLinkStyles = {
  position: 'relative',
  px: 1,
  py: 2,
  color: 'whiteAlpha.800',
  fontSize: 'sm',
  fontWeight: 'semibold',
  letterSpacing: '0.18em',
  textTransform: 'uppercase',
  _after: {
    content: '""',
    position: 'absolute',
    left: 0,
    bottom: '1px',
    width: '100%',
    height: '1px',
    bg: 'white',
    transform: 'scaleX(0)',
    transformOrigin: 'center',
    transition: 'transform 0.2s ease',
  },
  _hover: {
    color: 'white',
    textDecoration: 'none',
    _after: {
      transform: 'scaleX(1)',
    },
  },
};

const surfaceButtonStyles = {
  borderRadius: 'full',
  borderColor: 'whiteAlpha.300',
  color: 'white',
  bg: 'whiteAlpha.50',
  _hover: {
    bg: 'whiteAlpha.100',
    borderColor: 'whiteAlpha.500',
  },
  _active: {
    bg: 'whiteAlpha.200',
  },
};

const DesktopNavLink = ({ href, children }) => (
  <LinkBox>
    <LinkOverlay as={NextLink} href={href}>
      <Text transition="color 0.2s ease" cursor="pointer" {...desktopLinkStyles}>
        {children}
      </Text>
    </LinkOverlay>
  </LinkBox>
);

const LoginStatus = ({ session }) => (
  <HStack
    spacing={2}
    color="whiteAlpha.700"
    fontSize="sm"
    px={3}
    py={2}
    border="1px solid"
    borderColor="whiteAlpha.200"
    bg="whiteAlpha.50"
    rounded="full"
    display={{ base: 'none', md: 'flex' }}
    maxW="220px"
  >
    {session ? (
      <>
        <Box as="span" color="white">
          ●
        </Box>
        <Text noOfLines={1}>Signed in as {session.user.name}</Text>
      </>
    ) : (
      <>
        <Box as="span" color="whiteAlpha.600">
          ●
        </Box>
        <Text>Guest</Text>
      </>
    )}
  </HStack>
);

const UserMenuItem = ({ href, icon, label, onClick, color = 'white', hoverBg = 'gray.700' }) => (
  <MenuItem
    as={href ? NextLink : undefined}
    href={href}
    onClick={onClick}
    bg="gray.800"
    _hover={{ bg: hoverBg }}
    _focus={{ bg: hoverBg }}
    _active={{ bg: hoverBg === 'gray.700' ? 'gray.600' : hoverBg }}
  >
    <HStack>
      {typeof icon === 'string' ? (
        <Box as="span" mr={2}>
          {icon}
        </Box>
      ) : (
        icon
      )}
      <Text color={color}>{label}</Text>
    </HStack>
  </MenuItem>
);

const CartButton = ({ cartItemCount }) => (
  <Button
    as={NextLink}
    href="/cart"
    variant="outline"
    borderWidth="1px"
    leftIcon={<FaShoppingCart />}
    position="relative"
    pr={cartItemCount > 0 ? 8 : 4}
    size="sm"
    {...surfaceButtonStyles}
  >
    Cart
    {cartItemCount > 0 && (
      <Badge
        position="absolute"
        top={1}
        right={1}
        bg="white"
        color="black"
        borderRadius="full"
        px={2}
      >
        {cartItemCount}
      </Badge>
    )}
  </Button>
);

const UserMenu = ({ session, isAdmin }) => (
  <Menu>
    <MenuButton
      as={Button}
      variant="outline"
      borderWidth="1px"
      rightIcon={<ChevronDownIcon />}
      size="sm"
      px={3}
      {...surfaceButtonStyles}
    >
      <HStack>
        <Avatar size="sm" name={session.user.name} src={session.user.image} bg="whiteAlpha.300" />
        <Text color="white">{session.user.name}</Text>
      </HStack>
    </MenuButton>
    <MenuList bg="gray.800" borderColor="whiteAlpha.300" boxShadow="dark-lg" py={2}>
      <UserMenuItem href="/profile" icon={<FaUser />} label="Profile" />
      <UserMenuItem href="/orders" icon="📦" label="Orders" />
      {isAdmin && (
        <>
          <MenuDivider borderColor="whiteAlpha.300" />
          <UserMenuItem href="/admin/dashboard" icon="⚙️" label="Admin Dashboard" />
          <UserMenuItem href="/dev/debug" icon="🛠️" label="Debug Tools" />
        </>
      )}
      <MenuDivider borderColor="whiteAlpha.300" />
      <UserMenuItem
        onClick={() => signOut()}
        icon="🚪"
        label="Sign Out"
        color="red.300"
        hoverBg="red.900"
      />
    </MenuList>
  </Menu>
);

const DevToolsButton = ({ isAdmin }) => {
  if (!isAdmin) return null;

  return (
    <Button
      as={NextLink}
      href="/dev/debug"
      variant="outline"
      borderWidth="1px"
      leftIcon={<Text fontSize="lg">🛠️</Text>}
      size="sm"
      {...surfaceButtonStyles}
    >
      Debug Tools
    </Button>
  );
};

const BrandBlock = ({ isLogoHovered, setIsLogoHovered }) => (
  <LinkBox onMouseEnter={() => setIsLogoHovered(true)} onMouseLeave={() => setIsLogoHovered(false)}>
    <LinkOverlay as={NextLink} href="/">
      <Flex align="center" gap={3}>
        <Logo size="40px" isAnimated={isLogoHovered} />
        <Box lineHeight="1">
          <Text
            fontSize={{ base: 'lg', md: 'xl' }}
            fontWeight="bold"
            color="white"
            letterSpacing="0.35em"
          >
            KAPPY
          </Text>
          <Text
            display={{ base: 'none', md: 'block' }}
            mt={1}
            fontSize="10px"
            textTransform="uppercase"
            letterSpacing="0.28em"
            color="whiteAlpha.600"
          >
            Modern street essentials
          </Text>
        </Box>
      </Flex>
    </LinkOverlay>
  </LinkBox>
);

const MobileSheetLink = ({ href, label, meta, onNavigate }) => (
  <LinkBox w="full">
    <LinkOverlay as={NextLink} href={href} onClick={onNavigate}>
      <Flex
        justify="space-between"
        align="center"
        py={4}
        borderBottom="1px solid"
        borderColor="whiteAlpha.100"
      >
        <Box>
          <Text
            color="white"
            fontSize="xl"
            fontWeight="semibold"
            letterSpacing="0.08em"
            textTransform="uppercase"
          >
            {label}
          </Text>
          {meta && (
            <Text mt={1} color="whiteAlpha.600" fontSize="sm">
              {meta}
            </Text>
          )}
        </Box>
        <ChevronRightIcon color="whiteAlpha.500" boxSize={5} />
      </Flex>
    </LinkOverlay>
  </LinkBox>
);

const MobileNavSheet = ({ isOpen, onClose, navLinks, cartItemCount, session, isAdmin }) => (
  <Drawer isOpen={isOpen} placement="left" onClose={onClose} size="xs">
    <DrawerOverlay bg="blackAlpha.700" backdropFilter="blur(6px)" />
    <DrawerContent bg="black" color="white">
      <DrawerCloseButton top={4} right={4} color="white" />
      <DrawerHeader px={6} pt={6} borderBottom="1px solid" borderColor="whiteAlpha.200">
        <Text fontSize="xs" letterSpacing="0.28em" textTransform="uppercase" color="whiteAlpha.500">
          Navigation
        </Text>
        <Text mt={2} fontSize="2xl" fontWeight="bold" letterSpacing="0.24em">
          KAPPY
        </Text>
      </DrawerHeader>

      <DrawerBody px={6} py={6}>
        <VStack align="stretch" spacing={1}>
          {navLinks.map(link => (
            <MobileSheetLink
              key={link.href}
              href={link.href}
              label={link.label}
              meta={link.meta}
              onNavigate={onClose}
            />
          ))}
        </VStack>

        <Stack spacing={3} mt={8}>
          <Button
            as={NextLink}
            href="/cart"
            onClick={onClose}
            size="lg"
            leftIcon={<FaShoppingCart />}
            variant="outline"
            justifyContent="space-between"
            borderRadius="full"
            borderColor="whiteAlpha.300"
            color="white"
            bg="whiteAlpha.50"
            _hover={{ bg: 'whiteAlpha.100' }}
            rightIcon={
              cartItemCount > 0 ? (
                <Badge colorScheme="gray" bg="white" color="black" borderRadius="full" px={2}>
                  {cartItemCount}
                </Badge>
              ) : undefined
            }
          >
            Cart
          </Button>

          {session ? (
            <>
              <Button
                as={NextLink}
                href="/profile"
                onClick={onClose}
                size="lg"
                variant="outline"
                borderRadius="full"
                borderColor="whiteAlpha.300"
                color="white"
                bg="transparent"
                _hover={{ bg: 'whiteAlpha.100' }}
              >
                Profile
              </Button>
              <Button
                onClick={() => {
                  onClose();
                  signOut();
                }}
                size="lg"
                bg="white"
                color="black"
                borderRadius="full"
                _hover={{ bg: 'whiteAlpha.800' }}
              >
                Sign Out
              </Button>
            </>
          ) : (
            <Button
              as={NextLink}
              href="/auth"
              onClick={onClose}
              size="lg"
              bg="white"
              color="black"
              borderRadius="full"
              _hover={{ bg: 'whiteAlpha.800' }}
            >
              Sign In
            </Button>
          )}
        </Stack>

        <Divider my={8} borderColor="whiteAlpha.200" />

        <Stack spacing={4}>
          <Text
            fontSize="xs"
            letterSpacing="0.24em"
            textTransform="uppercase"
            color="whiteAlpha.500"
          >
            Account
          </Text>
          <Text color="whiteAlpha.700" fontSize="sm">
            {session ? `Signed in as ${session.user.name}` : 'Browsing as guest'}
          </Text>
          {isAdmin && (
            <Stack spacing={3}>
              <Button
                as={NextLink}
                href="/admin/dashboard"
                onClick={onClose}
                variant="ghost"
                justifyContent="space-between"
                color="whiteAlpha.800"
                rightIcon={<ChevronRightIcon />}
              >
                Admin Dashboard
              </Button>
              <Button
                as={NextLink}
                href="/dev/debug"
                onClick={onClose}
                variant="ghost"
                justifyContent="space-between"
                color="whiteAlpha.800"
                rightIcon={<ChevronRightIcon />}
              >
                Debug Tools
              </Button>
            </Stack>
          )}
        </Stack>
      </DrawerBody>
    </DrawerContent>
  </Drawer>
);

/**
 * Main navigation bar component for the application.
 * Provides navigation links, user authentication, and cart functionality.
 */
export default function Navbar() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [isLogoHovered, setIsLogoHovered] = useState(false);
  const { getCartCount } = useCart();
  const { data: session } = useSession();
  const cartItemCount = getCartCount();
  const isAdmin = session?.user?.role === 'admin';

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/shop', label: 'Shop' },
    { href: '/about', label: 'About' },
  ];

  const mobileNavLinks = [
    { href: '/', label: 'Home', meta: 'Landing and latest highlights' },
    { href: '/shop', label: 'Shop', meta: 'Browse curated streetwear pieces' },
    { href: '/about', label: 'About', meta: 'Brand story and direction' },
    ...(session
      ? [{ href: '/orders', label: 'Orders', meta: 'Track purchases and history' }]
      : [{ href: '/auth', label: 'Sign In', meta: 'Access your account' }]),
    ...(isAdmin
      ? [
          { href: '/admin/dashboard', label: 'Admin', meta: 'Store management controls' },
          { href: '/dev/debug', label: 'Debug', meta: 'Internal development tools' },
        ]
      : []),
  ];

  return (
    <Box
      position="sticky"
      top={0}
      zIndex={1000}
      bg="rgba(0, 0, 0, 0.88)"
      backdropFilter="blur(16px)"
      borderBottom="1px solid"
      borderColor="rgba(255, 255, 255, 0.12)"
    >
      <Container maxW="container.xl">
        <Flex minH="78px" py={3} align="center" justify="space-between" gap={4}>
          <IconButton
            display={{ base: 'flex', md: 'none' }}
            onClick={onOpen}
            icon={<HamburgerIcon w={5} h={5} />}
            variant="outline"
            borderColor="whiteAlpha.300"
            color="white"
            bg="whiteAlpha.50"
            _hover={{ bg: 'whiteAlpha.100' }}
            _active={{ bg: 'whiteAlpha.200' }}
            borderRadius="full"
            aria-label="Open navigation"
          />

          <BrandBlock isLogoHovered={isLogoHovered} setIsLogoHovered={setIsLogoHovered} />

          <HStack spacing={10} flex={1} justify="center" display={{ base: 'none', md: 'flex' }}>
            {navLinks.map(link => (
              <DesktopNavLink key={link.href} href={link.href}>
                {link.label}
              </DesktopNavLink>
            ))}
          </HStack>

          <HStack spacing={4} display={{ base: 'none', md: 'flex' }}>
            {isAdmin && (
              <>
                <DevToolsButton isAdmin={isAdmin} />
                <Button
                  as={NextLink}
                  href="/admin/dashboard"
                  variant="outline"
                  borderWidth="1px"
                  leftIcon={<Text fontSize="lg">⚙️</Text>}
                  size="sm"
                  {...surfaceButtonStyles}
                >
                  Admin
                </Button>
              </>
            )}
            <LoginStatus session={session} />
            {session ? (
              <>
                <CartButton cartItemCount={cartItemCount} />
                <UserMenu session={session} isAdmin={isAdmin} />
              </>
            ) : (
              <Button
                as={NextLink}
                href="/auth"
                bg="white"
                color="black"
                _hover={{ bg: 'whiteAlpha.800' }}
                size="sm"
                borderRadius="full"
                px={6}
              >
                Sign In
              </Button>
            )}
          </HStack>
        </Flex>
      </Container>

      <MobileNavSheet
        isOpen={isOpen}
        onClose={onClose}
        navLinks={mobileNavLinks}
        cartItemCount={cartItemCount}
        session={session}
        isAdmin={isAdmin}
      />
    </Box>
  );
}
