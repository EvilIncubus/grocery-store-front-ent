import { Button, Center, Stack, Text, Title } from "@mantine/core";
import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <Center h="100vh">
      <Stack align="center" gap="sm">
        <Title order={1}>404</Title>
        <Text c="dimmed">This page doesn't exist.</Text>
        <Button component={Link} to="/">
          Back to storefront
        </Button>
      </Stack>
    </Center>
  );
}

export function Forbidden() {
  return (
    <Center h="100vh">
      <Stack align="center" gap="sm">
        <Title order={1}>403</Title>
        <Text c="dimmed">You don't have access to this page.</Text>
        <Button component={Link} to="/">
          Back to storefront
        </Button>
      </Stack>
    </Center>
  );
}
