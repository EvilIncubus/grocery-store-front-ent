import { useState } from "react";
import {
  Alert,
  Anchor,
  Button,
  Container,
  Group,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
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
    <Container size={460} py="xl">
      <Title order={2} ta="center">
        Create your account
      </Title>
      <Text c="dimmed" size="sm" ta="center" mt={4}>
        Join Groceries Story to start shopping
      </Text>

      <Paper withBorder shadow="sm" p="lg" radius="md" mt="xl">
        <form onSubmit={handleSubmit}>
          <Stack>
            {error && <Alert color="red">{error}</Alert>}
            <Group grow>
              <TextInput label="First name" withAsterisk {...form.getInputProps("firstName")} />
              <TextInput label="Last name" withAsterisk {...form.getInputProps("lastName")} />
            </Group>
            <TextInput
              label="Email"
              placeholder="you@example.com"
              withAsterisk
              {...form.getInputProps("email")}
            />
            <TextInput label="Phone" placeholder="+1 555 000 0000" withAsterisk {...form.getInputProps("phone")} />
            <PasswordInput
              label="Password"
              placeholder="At least 8 characters"
              withAsterisk
              {...form.getInputProps("password")}
            />
            <Button type="submit" fullWidth loading={submitting}>
              Sign up
            </Button>
          </Stack>
        </form>
      </Paper>

      <Text ta="center" mt="md" size="sm">
        Already have an account?{" "}
        <Anchor component={Link} to="/login">
          Log in
        </Anchor>
      </Text>
    </Container>
  );
}
