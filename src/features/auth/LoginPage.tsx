import { needsConfirmation } from "@/api/auth";
import { t } from "@/i18n";
import { useState } from "react";
import { Alert, Anchor, Button, Divider, PasswordInput, Stack, Text, TextInput } from "@mantine/core";
import { AuthShell } from "@/components/layout/AuthShell";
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
      password: (v) => (v.length > 0 ? null : t("Password is required")),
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
      if (needsConfirmation(e)) {
        navigate(`/verify-email?email=${encodeURIComponent(values.email.trim())}`, { state });
        return;
      }
      const status = (e as { response?: { status?: number } })?.response?.status;
      setError(status === 401 ? t("Incorrect email or password.") : t("Login failed. Please try again."));
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <AuthShell
      eyebrow={t("Welcome back")}
      title={<>{t("Log in to")}{" "}<em>{t("your basket")}</em></>}
      subtitle={t("Pick up right where you left off.")}
      footer={
        <>
          {t("New here?")}
          <Anchor component={Link} to="/register" fw={700}>
            {t("Create an account")}
          </Anchor>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          {error && (
            <Alert color="red" radius="lg" data-testid="login-error">
              {error}
            </Alert>
          )}
          <TextInput
            label={t("Email")}
            placeholder="you@example.com"
            size="md"
            data-testid="login-email"
            withAsterisk
            {...form.getInputProps("email")}
          />
          <PasswordInput
            label={t("Password")}
            placeholder={t("Your password")}
            size="md"
            data-testid="login-password"
            withAsterisk
            {...form.getInputProps("password")}
          />
          <Button type="submit" size="lg" fullWidth mt="sm" loading={submitting} data-testid="login-submit">
            {t("Log in")}
          </Button>
        </Stack>
      </form>

      {/* Local development only: hosted builds use different passwords and must not advertise accounts. */}
      {import.meta.env.DEV && (
        <>
          <Divider my="lg" label={t("Demo accounts")} labelPosition="center" />
          <Text size="xs" c="dimmed" ta="center">
            {t("customer@demo.io · staff@demo.io · admin@demo.io")}
            <br />
            {t("password: password123")}
          </Text>
        </>
      )}
    </AuthShell>
  );
}
