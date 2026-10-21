import { AppShell, Button, Group, Menu, Text } from "@mantine/core";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { roleHome } from "@/auth/roleHome";
import { CartButton } from "@/components/CartButton";

/** Shell for the public storefront + customer pages. */
export function PublicLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <AppShell header={{ height: 60 }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Text component={Link} to="/" fw={700} size="lg" td="none" c="inherit">
            🛒 Groceries Story
          </Text>

          <Group gap="xs">
            {isAuthenticated && user?.role === "CUSTOMER" && <CartButton />}

            {!isAuthenticated && (
              <>
                <Button component={Link} to="/login" variant="subtle">
                  Log in
                </Button>
                <Button component={Link} to="/register">
                  Sign up
                </Button>
              </>
            )}

            {isAuthenticated && user?.role === "CUSTOMER" && (
              <Menu shadow="md" width={180}>
                <Menu.Target>
                  <Button variant="light">{user.firstName || user.email}</Button>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Item component={Link} to="/cart">
                    Cart
                  </Menu.Item>
                  <Menu.Item component={Link} to="/orders">
                    Orders
                  </Menu.Item>
                  <Menu.Item component={Link} to="/profile">
                    Profile
                  </Menu.Item>
                  <Menu.Divider />
                  <Menu.Item color="red" onClick={handleLogout}>
                    Log out
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            )}

            {isAuthenticated && user && user.role !== "CUSTOMER" && (
              <>
                <Button component={Link} to={roleHome(user.role)} variant="light">
                  Dashboard
                </Button>
                <Button variant="subtle" onClick={handleLogout}>
                  Log out
                </Button>
              </>
            )}
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
