import { useEffect } from "react";
import { ActionIcon, AppShell, Avatar, Box, Burger, Button, Group, NavLink, ScrollArea, Stack, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconExternalLink, IconLogout } from "@tabler/icons-react";
import { Link, NavLink as RouterNavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { getNavItems } from "@/components/nav";
import { Logo } from "@/components/brand/Logo";

/** Shell for the STAFF/ADMIN back-office: collapsible navbar + header. */
export function DashboardLayout() {
  const [opened, { toggle, close }] = useDisclosure();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const items = user ? getNavItems(user.role) : [];
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  const isAdmin = user?.role === "ADMIN";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <AppShell
      header={{ height: 68 }}
      navbar={{ width: 264, breakpoint: "sm", collapsed: { mobile: !opened } }}
      padding="lg"
      styles={{
        header: { background: "rgba(251,248,242,0.85)", backdropFilter: "blur(12px)" },
        navbar: { background: "var(--mantine-color-forest-9)", borderRight: "none" },
      }}
    >
      <AppShell.Header>
        <Group h="100%" px={{ base: "sm", sm: "lg" }} justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Logo to={isAdmin ? "/admin" : "/staff"} suffix={isAdmin ? "Admin" : "Staff"} />
          </Group>
          <Group gap="xs" wrap="nowrap">
            <Button component={Link} to="/" variant="subtle" color="dark" rightSection={<IconExternalLink size={15} />} visibleFrom="sm">
              Storefront
            </Button>
            <ActionIcon component={Link} to="/" variant="subtle" color="dark" size={40} radius="xl" hiddenFrom="sm" aria-label="Storefront">
              <IconExternalLink size={19} />
            </ActionIcon>
            <Button variant="light" color="red" leftSection={<IconLogout size={16} />} onClick={handleLogout} visibleFrom="sm">
              Log out
            </Button>
            <ActionIcon variant="light" color="red" size={40} radius="xl" hiddenFrom="sm" aria-label="Log out" onClick={handleLogout}>
              <IconLogout size={19} />
            </ActionIcon>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <AppShell.Section grow component={ScrollArea}>
          <Text fz={11} fw={700} c="#9fb5a7" tt="uppercase" px="sm" mb="xs" mt="xs" style={{ letterSpacing: "0.12em" }}>
            Manage
          </Text>
          <Stack gap={4}>
            {items.map((item) => {
              const active =
                item.to === location.pathname ||
                (item.to !== "/staff" && item.to !== "/admin" && location.pathname.startsWith(item.to));
              return (
                <NavLink
                  key={item.to}
                  component={RouterNavLink}
                  to={item.to}
                  end={item.to === "/staff" || item.to === "/admin"}
                  label={item.label}
                  onClick={close}
                  leftSection={<item.icon size={19} stroke={1.8} />}
                  active={active}
                  variant="filled"
                  color="tangerine"
                  styles={{
                    root: { borderRadius: 14, color: active ? "#fff" : "#d6e4da", fontWeight: 600 },
                  }}
                />
              );
            })}
          </Stack>
        </AppShell.Section>
        <AppShell.Section>
          <Box p="sm" style={{ borderRadius: 16, background: "rgba(255,255,255,0.07)" }}>
            <Group gap="sm" wrap="nowrap">
              <Avatar color="tangerine" variant="filled" radius="xl">
                {(user?.firstName?.[0] ?? user?.email?.[0] ?? "?").toUpperCase()}
              </Avatar>
              <div style={{ minWidth: 0 }}>
                <Text fz="sm" fw={700} c="#fff" truncate>
                  {user?.firstName ? `${user.firstName} ${user.lastName ?? ""}` : user?.email}
                </Text>
                <Text fz="xs" c="#9fb5a7">
                  {isAdmin ? "Administrator" : "Staff member"}
                </Text>
              </div>
            </Group>
          </Box>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
