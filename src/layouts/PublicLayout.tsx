import { useEffect, useState } from "react";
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
  TextInput,
  UnstyledButton,
} from "@mantine/core";
import { useWindowScroll } from "@mantine/hooks";
import {
  IconChevronDown,
  IconLayoutDashboard,
  IconLogout,
  IconPackage,
  IconSearch,
  IconShoppingBag,
  IconUserCircle,
} from "@tabler/icons-react";
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { roleHome } from "@/auth/roleHome";
import { CartButton } from "@/components/CartButton";
import { Logo } from "@/components/brand/Logo";
import { useCategoryTree } from "@/api/catalog";
import classes from "./PublicLayout.module.css";

/** Header search: submits to the storefront's ?q= and keeps itself in sync with it. */
function HeaderSearch() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const urlQ = location.pathname === "/" ? params.get("q") ?? "" : "";
  const [value, setValue] = useState(urlQ);

  useEffect(() => {
    setValue(urlQ);
  }, [urlQ]);

  return (
    <form
      className={classes.search}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = value.trim();
        const next = new URLSearchParams(location.pathname === "/" ? params : undefined);
        if (q) next.set("q", q);
        else next.delete("q");
        next.delete("page");
        const search = next.toString();
        navigate({ pathname: "/", search: search ? `?${search}` : "" }, { state: { scrollToCatalog: true } });
      }}
    >
      <TextInput
        value={value}
        onChange={(e) => setValue(e.currentTarget.value)}
        placeholder="Search milk, croissants, peaches…"
        aria-label="Search products"
        radius="xl"
        leftSection={<IconSearch size={18} stroke={1.8} />}
        classNames={{ input: classes.searchInput }}
      />
    </form>
  );
}

function AccountMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() || user.email[0].toUpperCase();

  return (
    <Menu shadow="lg" width={220} position="bottom-end" radius="lg">
      <Menu.Target>
        <UnstyledButton aria-label="Account menu">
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
          {user.firstName ? `Hi, ${user.firstName}` : user.email}
        </Menu.Label>
        <Menu.Item component={Link} to="/cart" leftSection={<IconShoppingBag size={17} />}>
          Basket
        </Menu.Item>
        <Menu.Item component={Link} to="/orders" leftSection={<IconPackage size={17} />}>
          Orders
        </Menu.Item>
        <Menu.Item component={Link} to="/profile" leftSection={<IconUserCircle size={17} />}>
          Profile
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
          Log out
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
                A neighbourhood grocery, online. Bread from the morning bake, fruit from the orchard, and a
                checkout that takes seconds.
              </Text>
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 6, md: 3 }}>
            <div className={classes.footerHeading}>Aisles</div>
            <Stack gap={0}>
              {(tree ?? []).slice(0, 9).map((c) => (
                <Link key={c.id} to={`/?category=${c.id}`} state={{ scrollToCatalog: true }} className={classes.footerLink}>
                  {c.name}
                </Link>
              ))}
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 6, md: 2 }}>
            <div className={classes.footerHeading}>Account</div>
            <Stack gap={0}>
              {isAuthenticated ? (
                <>
                  <Link to="/orders" className={classes.footerLink}>Orders</Link>
                  <Link to="/profile" className={classes.footerLink}>Profile</Link>
                  <Link to="/cart" className={classes.footerLink}>Basket</Link>
                </>
              ) : (
                <>
                  <Link to="/login" className={classes.footerLink}>Log in</Link>
                  <Link to="/register" className={classes.footerLink}>Create account</Link>
                </>
              )}
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 3 }}>
            <div className={classes.footerHeading}>About this shop</div>
            <Text c="#c8d8cd" fz="sm" lh={1.7}>
              Groceries Story is a demo store built to show a full shopping flow. Payments are simulated, so no
              real money moves and nothing is delivered.
            </Text>
          </Grid.Col>
        </Grid>
        <Group justify="space-between" mt={56} pt="lg" style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}>
          <Text fz="xs" c="#9fb5a7">
            © {new Date().getFullYear()} Groceries Story
          </Text>
          <Text fz="xs" c="#9fb5a7">
            Every illustration in this shop is drawn in code.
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

/** Shell for the public storefront + customer pages. */
export function PublicLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [scroll] = useWindowScroll();
  useScrollTopOnNavigate();

  return (
    <>
      <header className={`${classes.header} ${scroll.y > 8 ? classes.scrolled : ""}`}>
        <Container size="xl" className={classes.inner}>
          <Logo />
          <Box visibleFrom="sm" style={{ flex: 1 }}>
            <HeaderSearch />
          </Box>
          <Group gap="sm" wrap="nowrap" ml="auto">
            {!isAuthenticated && (
              <>
                <Button component={Link} to="/login" variant="subtle" color="dark">
                  Log in
                </Button>
                <Button component={Link} to="/register" color="tangerine">
                  Sign up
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
                  Dashboard
                </Button>
                <ActionIcon component={Link} to={roleHome(user.role)} variant="light" size={40} radius="xl" hiddenFrom="sm" aria-label="Dashboard">
                  <IconLayoutDashboard size={19} />
                </ActionIcon>
                <Button
                  variant="subtle"
                  color="dark"
                  visibleFrom="sm"
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                >
                  Log out
                </Button>
                <ActionIcon
                  variant="subtle"
                  color="dark"
                  size={40}
                  radius="xl"
                  hiddenFrom="sm"
                  aria-label="Log out"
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
    </>
  );
}
