import { t, locale } from "@/i18n";
import { useState } from "react";
import { Alert, Box, Button, Center, Container, Group, Loader, SegmentedControl, Stack, Text, ThemeIcon } from "@mantine/core";
import { IconInfoCircle, IconMail } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import { useOutbox } from "@/api/outbox";
import { useIsCustomer } from "@/api/shop";
import { PageHeader } from "@/components/layout/PageHeader";
import { emailBody, emailSubject } from "./emailText";

/** Every email the shop wrote: customers see theirs, staff the team inbox and what customers got. */
export function OutboxPage() {
  const { data: all, isLoading } = useOutbox();
  const customer = useIsCustomer();
  const [box, setBox] = useState<"team" | "customers">("team");
  const data = customer ? all : (all ?? []).filter((e) => (e.audience === "STAFF") === (box === "team"));

  return (
    <Container size="md" py={customer ? 48 : "md"}>
      <PageHeader eyebrow={t("Mail")} title={t("Emails")} subtitle={customer ? t("What we've written to you.") : t("Team mail, and what the shop has written to customers.")} />
      <Alert variant="light" color="blue" radius="lg" icon={<IconInfoCircle size={18} />} mb="lg">
        {customer
          ? t("Receipts and order updates also go to your email address.")
          : t("New paid orders and cancellations also go to the company mailbox, and customers get their receipts by email.")}
      </Alert>
      {!customer && (
        <SegmentedControl
          mb="lg"
          value={box}
          onChange={(v) => setBox(v as "team" | "customers")}
          data={[
            { value: "team", label: t("Team inbox") },
            { value: "customers", label: t("Sent to customers") },
          ]}
        />
      )}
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
                    {e.audience === "STAFF" ? t("Hello team,") : `${t("Hi")} ${e.firstName || t("there")}!`} {emailBody(e)}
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
