import { useState } from "react";
import { Alert, Anchor, Button, Group, PasswordInput, Stack, TextInput } from "@mantine/core";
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
      firstName: (v) => (v.trim() ? null : "Required"),
      lastName: (v) => (v.trim() ? null : "Required"),
      email: (v) => (/^\S+@\S+\.\S+$/.test(v) ? null : "Enter a valid email"),
      password: (v) => (v.length >= 8 ? null : "At least 8 characters"),
      phone: (v) => (v.trim() ? null : "Required"),
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    setError(null);
    setSubmitting(true);
    try {
      const user = await register(values);
      navigate(roleHome(user.role), { replace: true });
    } catch (e) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      setError(
        status === 409
          ? "An account with this email already exists."
          : "Registration failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <AuthShell
      eyebrow="Join the shop"
      title={<>Create <em>your account</em></>}
      subtitle="It takes a minute, and your first basket is waiting."
      footer={
        <>
          Already have an account?{" "}
          <Anchor component={Link} to="/login" fw={700}>
            Log in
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
            <TextInput label="First name" size="md" data-testid="register-first-name" withAsterisk {...form.getInputProps("firstName")} />
            <TextInput label="Last name" size="md" data-testid="register-last-name" withAsterisk {...form.getInputProps("lastName")} />
          </Group>
          <TextInput
            label="Email"
            placeholder="you@example.com"
            size="md"
            data-testid="register-email"
            withAsterisk
            {...form.getInputProps("email")}
          />
          <TextInput label="Phone" placeholder="+1 555 000 0000" size="md" data-testid="register-phone" withAsterisk {...form.getInputProps("phone")} />
          <PasswordInput
            label="Password"
            placeholder="At least 8 characters"
            size="md"
            data-testid="register-password"
            withAsterisk
            {...form.getInputProps("password")}
          />
          <Button type="submit" size="lg" color="tangerine" fullWidth mt="sm" loading={submitting} data-testid="register-submit">
            Create account
          </Button>
        </Stack>
      </form>
    </AuthShell>
  );
}
