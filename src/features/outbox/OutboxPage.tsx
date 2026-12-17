import { t, locale } from "@/i18n";
import { Alert, Box, Button, Center, Container, Group, Loader, Stack, Text, ThemeIcon } from "@mantine/core";
import { IconInfoCircle, IconMail } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import { useOutbox } from "@/api/outbox";
import { useIsCustomer } from "@/api/shop";
import { PageHeader } from "@/components/layout/PageHeader";
import { emailBody, emailSubject } from "./emailText";

/** The demo outbox: every email the shop would have sent. */
export function OutboxPage() {
  const { data, isLoading } = useOutbox();
  const customer = useIsCustomer();

  return (
    <Container size="md" py={customer ? 48 : "md"}>
      <PageHeader eyebrow={t("Mail")} title={t("Emails")} subtitle={customer ? t("What we've written to you.") : t("What the shop has written to customers.")} />
      <Alert variant="light" color="blue" radius="lg" icon={<IconInfoCircle size={18} />} mb="lg">
        {t("This is a demo shop, so nothing is really sent. The messages are collected here instead.")}
      </Alert>
      {isLoading ? (
        <Center py={60}>
          <Loader />
        </Center>
      ) : (data ?? []).length === 0 ? (
        <Text c="dimmed" ta="center" py={40}>
          {t("No emails yet. Place an order and they will show up here.")}
        </Text>
      ) : (
        <Stack gap="sm">
          {data!.map((e) => (
            <Box key={e.id} className="surface" p="lg" data-testid="email">
              <Group wrap="nowrap" align="flex-start">
                <ThemeIcon variant="light" radius="xl" size={38}>
                  <IconMail size={19} />
                </ThemeIcon>
                <Box style={{ flex: 1, minWidth: 0 }}>
                  <Group justify="space-between" gap="xs">
                    <Text fw={700}>{emailSubject(e)}</Text>
                    <Text fz="xs" c="dimmed">
                      {new Date(e.createdAt).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" })}
                    </Text>
                  </Group>
                  <Text fz="xs" c="dimmed">
                    {t("To {0}", e.recipient)}
                  </Text>
                  <Text fz="sm" mt={6}>
                    {t("Hi")}{" "}{e.firstName || t("there")}! {emailBody(e)}
                  </Text>
                  {customer && (
                    <Button component={Link} to={`/orders/${e.orderId}/receipt`} variant="subtle" size="compact-sm" mt={6} px={0}>
                      {t("View receipt")}
                    </Button>
                  )}
                </Box>
              </Group>
            </Box>
          ))}
        </Stack>
      )}
    </Container>
  );
}
