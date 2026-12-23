import { LangSwitch } from "@/components/LangSwitch";
import { t, tr } from "@/i18n";
import { useEffect } from "react";
import {
  ActionIcon,
  Avatar,
  Box,
  Button,
  Container,
  Grid,
  Group,
  Menu,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { useWindowScroll } from "@mantine/hooks";
import {
  IconChefHat,
  IconChevronDown,
  IconHeart,
  IconMail,
  IconDeviceMobile,
  IconLayoutDashboard,
  IconLogout,
  IconPackage,
  IconShoppingBag,
  IconUserCircle,
} from "@tabler/icons-react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { roleHome } from "@/auth/roleHome";
import { CartButton } from "@/components/CartButton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "@/components/brand/Logo";
import { HeaderSearch } from "@/components/search/HeaderSearch";
import { useCategoryTree } from "@/api/catalog";
import { useLiveOrders } from "@/api/live";
import { PrivacyNotice } from "@/features/privacy/PrivacyNotice";
import { notifications } from "@mantine/notifications";
import classes from "./PublicLayout.module.css";

function AccountMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() || user.email[0].toUpperCase();

  return (
    <Menu shadow="lg" width={220} position="bottom-end" radius="lg">
      <Menu.Target>
        <UnstyledButton aria-label={t("Account menu")}>
          <Group gap={6} wrap="nowrap">
            <Avatar color="tangerine" variant="filled" radius="xl" size={40}>
              {initials}
            </Avatar>
            <IconChevronDown size={16} stroke={2} color="var(--mantine-color-dimmed)" />
          </Group>
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>
          {user.firstName ? t("Hi, {0}", user.firstName) : user.email}
        </Menu.Label>
        <Menu.Item component={Link} to="/cart" leftSection={<IconShoppingBag size={17} />}>
          {t("Basket")}
        </Menu.Item>
        <Menu.Item component={Link} to="/orders" leftSection={<IconPackage size={17} />}>
          {t("Orders")}
        </Menu.Item>
        <Menu.Item component={Link} to="/app" leftSection={<IconDeviceMobile size={17} />}>
          {t("Get the app")}
        </Menu.Item>
        <Menu.Item component={Link} to="/emails" leftSection={<IconMail size={17} />}>
          {t("Emails")}
        </Menu.Item>
        <Menu.Item component={Link} to="/favourites" leftSection={<IconHeart size={17} />}>
          {t("Favourites")}
        </Menu.Item>
        <Menu.Item component={Link} to="/recipes" leftSection={<IconChefHat size={17} />}>
          {t("Recipes")}
        </Menu.Item>
        <Menu.Item component={Link} to="/profile" leftSection={<IconUserCircle size={17} />}>
          {t("Profile")}
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item
          color="red"
          leftSection={<IconLogout size={17} />}
          onClick={() => {
            logout();
            navigate("/");
          }}
        >
          {t("Log out")}
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

function Footer() {
  const { data: tree } = useCategoryTree();
  const { isAuthenticated } = useAuth();
  return (
    <footer className={classes.footer}>
      <Container size="xl" py={64} pos="relative">
        <Grid gap={40}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Stack gap="md" maw={320}>
              <Logo inverted />
              <Text c="#c8d8cd" fz="sm" lh={1.7}>
                {t("A neighbourhood grocery, online. Bread from the morning bake, fruit from the orchard, and a checkout that takes seconds.")}
              </Text>
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 6, md: 3 }}>
            <div className={classes.footerHeading}>{t("Aisles")}</div>
            <Stack gap={0}>
              {(tree ?? []).slice(0, 9).map((c) => (
                <Link key={c.id} to={`/?category=${c.id}`} state={{ scrollToCatalog: true }} className={classes.footerLink}>
                  {tr(c.name)}
                </Link>
              ))}
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 6, md: 2 }}>
            <div className={classes.footerHeading}>{t("Account")}</div>
            <Stack gap={0}>
              <Link to="/recipes" className={classes.footerLink}>{t("Recipes")}</Link>
              <Link to="/app" className={classes.footerLink}>{t("Get the app")}</Link>
              {isAuthenticated ? (
                <>
                  <Link to="/orders" className={classes.footerLink}>{t("Orders")}</Link>
                  <Link to="/profile" className={classes.footerLink}>{t("Profile")}</Link>
                  <Link to="/cart" className={classes.footerLink}>{t("Basket")}</Link>
                </>
              ) : (
                <>
                  <Link to="/login" className={classes.footerLink}>{t("Log in")}</Link>
                  <Link to="/register" className={classes.footerLink}>{t("Create account")}</Link>
                </>
              )}
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 3 }}>
            <div className={classes.footerHeading}>{t("About this shop")}</div>
            <Text c="#c8d8cd" fz="sm" lh={1.7}>
              {t("Groceries Story is a demo store built to show a full shopping flow. Payments are simulated, so no real money moves and nothing is delivered.")}
            </Text>
          </Grid.Col>
        </Grid>
        <Group justify="space-between" mt={56} pt="lg" style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}>
          <Text fz="xs" c="#9fb5a7">
            {t("© {0} Groceries Story", new Date().getFullYear())}
          </Text>
          <Link to="/privacy" className={classes.footerLink}>
            {t("How we use your data")}
          </Link>
          <Text fz="xs" c="#9fb5a7">
            {t("Every illustration in this shop is drawn in code.")}
          </Text>
        </Group>
      </Container>
    </footer>
  );
}

/** New pages start at the top; filter changes on the same page (query string only) keep the position. */
function useScrollTopOnNavigate() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
}

/** Only what happens without the customer doing it: staff moving the order along. */
const LIVE_NOTICE: Record<string, string> = {
  PACKING: t("Your groceries are being packed"),
  ON_THE_WAY: t("Your order is on the way"),
  DELIVERED: t("Your order was delivered"),
};

/** Shell for the public storefront + customer pages. */
export function PublicLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [scroll] = useWindowScroll();
  useScrollTopOnNavigate();
  useLiveOrders(user?.role === "CUSTOMER", (push) => {
    const message = LIVE_NOTICE[push.kind];
    if (message) {
      notifications.show({ color: "forest", title: t("Order #{0}", push.orderId), message });
    }
  });

  return (
    <>
      <header className={`${classes.header} ${scroll.y > 8 ? classes.scrolled : ""}`}>
        <Container size="xl" className={classes.inner}>
          <Logo />
          <Box visibleFrom="sm" style={{ flex: 1 }}>
            <HeaderSearch />
          </Box>
          <Group gap={6} wrap="nowrap" ml="auto" style={{ minWidth: 0 }}>
            <LangSwitch />
            <ThemeToggle />
            <Button component={Link} to="/recipes" variant="subtle" color="ink" leftSection={<IconChefHat size={18} />} visibleFrom="md">
              {t("Recipes")}
            </Button>
            {!isAuthenticated && (
              <>
                <Button component={Link} to="/login" variant="subtle" color="ink" visibleFrom="sm">
                  {t("Log in")}
                </Button>
                <Button component={Link} to="/register" color="tangerine" visibleFrom="sm">
                  {t("Sign up")}
                </Button>
                {/* phones: one button; the login page links to sign-up */}
                <Button component={Link} to="/login" color="tangerine" hiddenFrom="sm" px="md">
                  {t("Log in")}
                </Button>
              </>
            )}

            {isAuthenticated && user?.role === "CUSTOMER" && (
              <>
                <CartButton />
                <AccountMenu />
              </>
            )}

            {isAuthenticated && user && user.role !== "CUSTOMER" && (
              <>
                <Button
                  component={Link}
                  to={roleHome(user.role)}
                  variant="light"
                  leftSection={<IconLayoutDashboard size={17} />}
                  visibleFrom="sm"
                >
                  {t("Dashboard")}
                </Button>
                <ActionIcon component={Link} to={roleHome(user.role)} variant="light" size={40} radius="xl" hiddenFrom="sm" aria-label={t("Dashboard")}>
                  <IconLayoutDashboard size={19} />
                </ActionIcon>
                <Button
                  variant="subtle"
                  color="ink"
                  visibleFrom="sm"
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                >
                  {t("Log out")}
                </Button>
                <ActionIcon
                  variant="subtle"
                  color="ink"
                  size={40}
                  radius="xl"
                  hiddenFrom="sm"
                  aria-label={t("Log out")}
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                >
                  <IconLogout size={19} />
                </ActionIcon>
              </>
            )}
          </Group>
        </Container>
      </header>

      <main className={classes.main}>
        <Outlet />
      </main>

      <Footer />
      <PrivacyNotice />
    </>
  );
}
