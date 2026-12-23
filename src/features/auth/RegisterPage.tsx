import { t } from "@/i18n";
import { useState } from "react";
import { Alert, Anchor, Button, Group, PasswordInput, Stack, Text, TextInput } from "@mantine/core";
import { AuthShell } from "@/components/layout/AuthShell";
import { useForm } from "@mantine/form";
import { Link, useNavigate } from "react-router-dom";
import type { RegisterRequest } from "@/types";
import { useAuth } from "@/auth/AuthContext";
import { roleHome } from "@/auth/roleHome";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<RegisterRequest>({
    initialValues: { firstName: "", lastName: "", email: "", password: "", phone: "" },
    validate: {
      firstName: (v) => (v.trim() ? null : t("Required")),
      lastName: (v) => (v.trim() ? null : t("Required")),
      email: (v) => (/^\S+@\S+\.\S+$/.test(v) ? null : "Enter a valid email"),
      password: (v) => (v.length >= 8 ? null : "At least 8 characters"),
      phone: (v) => (v.trim() ? null : t("Required")),
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    setError(null);
    setSubmitting(true);
    try {
      const user = await register(values);
      if (!user) {
        navigate(`/verify-email?email=${encodeURIComponent(values.email.trim())}`, { replace: true });
        return;
      }
      navigate(roleHome(user.role), { replace: true });
    } catch (e) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      setError(
        status === 409
          ? t("An account with this email already exists.")
          : t("Registration failed. Please try again."),
      );
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <AuthShell
      eyebrow={t("Join the shop")}
      title={<>{t("Create")}{" "}<em>{t("your account")}</em></>}
      subtitle={t("It takes a minute, and your first basket is waiting.")}
      footer={
        <>
          {t("Already have an account?")}
          <Anchor component={Link} to="/login" fw={700}>
            {t("Log in")}
          </Anchor>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          {error && (
            <Alert color="red" radius="lg" data-testid="register-error">
              {error}
            </Alert>
          )}
          <Group grow>
            <TextInput label={t("First name")} size="md" data-testid="register-first-name" withAsterisk {...form.getInputProps("firstName")} />
            <TextInput label={t("Last name")} size="md" data-testid="register-last-name" withAsterisk {...form.getInputProps("lastName")} />
          </Group>
          <TextInput
            label={t("Email")}
            placeholder="you@example.com"
            size="md"
            data-testid="register-email"
            withAsterisk
            {...form.getInputProps("email")}
          />
          <TextInput label={t("Phone")} placeholder="+1 555 000 0000" size="md" data-testid="register-phone" withAsterisk {...form.getInputProps("phone")} />
          <PasswordInput
            label={t("Password")}
            placeholder={t("At least 8 characters")}
            size="md"
            data-testid="register-password"
            withAsterisk
            {...form.getInputProps("password")}
          />
          <Button type="submit" size="lg" color="tangerine" fullWidth mt="sm" loading={submitting} data-testid="register-submit">
            {t("Create account")}
          </Button>
          <Text fz="sm" c="dimmed" ta="center">
            {t("We use these details for your account and orders.")}{" "}
            <Anchor component={Link} to="/privacy" fz="sm">
              {t("How we use your data")}
            </Anchor>
          </Text>
        </Stack>
      </form>
    </AuthShell>
  );
}
