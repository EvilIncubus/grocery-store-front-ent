import { AppShell, Burger, Button, Group, NavLink, ScrollArea, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Link, NavLink as RouterNavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { getNavItems } from "@/components/nav";

/** Shell for the STAFF/ADMIN back-office: collapsible navbar + header. */
export function DashboardLayout() {
  const [opened, { toggle }] = useDisclosure();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const items = user ? getNavItems(user.role) : [];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 240, breakpoint: "sm", collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group gap="sm">
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Text fw={700} size="lg">
              🛒 Groceries Story · {user?.role === "ADMIN" ? "Admin" : "Staff"}
            </Text>
          </Group>
          <Group gap="xs">
            <Button component={Link} to="/" variant="subtle">
              Storefront
            </Button>
            <Button variant="light" color="red" onClick={handleLogout}>
              Log out
            </Button>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="xs">
        <ScrollArea>
          {items.map((item) => (
            <NavLink
              key={item.to}
              component={RouterNavLink}
              to={item.to}
              label={item.label}
              active={
                item.to === location.pathname ||
                (item.to !== "/staff" && item.to !== "/admin" && location.pathname.startsWith(item.to))
              }
            />
          ))}
        </ScrollArea>
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
