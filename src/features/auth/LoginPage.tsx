import { useState } from "react";
import {
  Alert,
  Anchor,
  Button,
  Container,
  Divider,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { LoginRequest } from "@/types";
import { useAuth } from "@/auth/AuthContext";
import { roleHome } from "@/auth/roleHome";
import { useAddCartItem } from "@/api/cart";
import type { PendingAdd } from "@/features/cart/useAddToCart";

interface LoginLocationState {
  from?: string;
  pendingAdd?: PendingAdd;
}

export function LoginPage() {
  const { login } = useAuth();
  const addItem = useAddCartItem();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as LoginLocationState;
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<LoginRequest>({
    initialValues: { email: "", password: "" },
    validate: {
      email: (v) => (/^\S+@\S+\.\S+$/.test(v) ? null : "Enter a valid email"),
      password: (v) => (v.length > 0 ? null : "Password is required"),
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(values);

      // Resume an add-to-cart that triggered this login (customers only).
      if (state.pendingAdd && user.role === "CUSTOMER") {
        try {
          await addItem.mutateAsync(state.pendingAdd);
          navigate("/cart");
          return;
        } catch {
          // product became unavailable — fall through to normal redirect
        }
      }

      navigate(state.from && user.role === "CUSTOMER" ? state.from : roleHome(user.role), {
        replace: true,
      });
    } catch (e) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      setError(status === 401 ? "Incorrect email or password." : "Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <Container size={420} py="xl">
      <Title order={2} ta="center">
        Welcome back
      </Title>
      <Text c="dimmed" size="sm" ta="center" mt={4}>
        Log in to your Groceries Story account
      </Text>

      <Paper withBorder shadow="sm" p="lg" radius="md" mt="xl">
        <form onSubmit={handleSubmit}>
          <Stack>
            {error && <Alert color="red" data-testid="login-error">{error}</Alert>}
            <TextInput
              label="Email"
              placeholder="you@example.com"
              data-testid="login-email"
              withAsterisk
              {...form.getInputProps("email")}
            />
            <PasswordInput
              label="Password"
              placeholder="Your password"
              data-testid="login-password"
              withAsterisk
              {...form.getInputProps("password")}
            />
            <Button type="submit" fullWidth loading={submitting} data-testid="login-submit">
              Log in
            </Button>
          </Stack>
        </form>

        {/* Local development only: hosted builds use different passwords and must not advertise accounts. */}
        {import.meta.env.DEV && (
          <>
            <Divider my="md" label="Demo accounts" labelPosition="center" />
            <Text size="xs" c="dimmed" ta="center">
              customer@demo.io · staff@demo.io · admin@demo.io
              <br />
              password: password123
            </Text>
          </>
        )}
      </Paper>

      <Text ta="center" mt="md" size="sm">
        No account?{" "}
        <Anchor component={Link} to="/register">
          Sign up
        </Anchor>
      </Text>
    </Container>
  );
}
