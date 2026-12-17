import { t } from "@/i18n";
import { useState } from "react";
import {
  Badge,
  Box,
  Button,
  Center,
  Container,
  Group,
  Loader,
  Modal,
  NumberInput,
  SegmentedControl,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
} from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import type { PromoCode, PromoType } from "@/types";
import { apiMessage, useCreatePromo, usePromoCodes, useSetPromoActive } from "@/api/shop";
import { PageHeader } from "@/components/layout/PageHeader";
import { formatDate, formatMoney, localToday } from "@/lib/format";

function describe(p: PromoCode) {
  if (p.type === "PERCENT") return t("{0}% off", p.value);
  if (p.type === "AMOUNT") return t("{0} off", formatMoney(p.value));
  return t("Free delivery");
}

function NewPromoModal({ opened, onClose }: { opened: boolean; onClose: () => void }) {
  const create = useCreatePromo();
  const [code, setCode] = useState("");
  const [type, setType] = useState<PromoType>("PERCENT");
  const [value, setValue] = useState<number | string>(10);
  const [min, setMin] = useState<number | string>(0);
  const [expiresOn, setExpiresOn] = useState("");

  const submit = () =>
    create.mutate(
      {
        code: code.trim(),
        type,
        value: type === "FREE_DELIVERY" ? 0 : Number(value),
        minSubtotal: Number(min) || 0,
        expiresOn: expiresOn || undefined,
      },
      {
        onSuccess: (p) => {
          notifications.show({ color: "green", message: t("Code {0} is live", p.code) });
          setCode("");
          onClose();
        },
        onError: (e) => notifications.show({ color: "red", message: apiMessage(e) ?? t("Couldn't create the code") }),
      },
    );

  return (
    <Modal opened={opened} onClose={onClose} title={t("New promo code")} centered radius="lg">
      <Stack>
        <TextInput
          label={t("Code")}
          placeholder={t("SPRING15")}
          value={code}
          onChange={(e) => setCode(e.currentTarget.value.toUpperCase())}
          data-autofocus
        />
        <SegmentedControl
          value={type}
          onChange={(v) => setType(v as PromoType)}
          data={[
            { value: "PERCENT", label: t("Percent off") },
            { value: "AMOUNT", label: t("Money off") },
            { value: "FREE_DELIVERY", label: t("Free delivery") },
          ]}
        />
        {type !== "FREE_DELIVERY" && (
          <NumberInput
            label={type === "PERCENT" ? t("Percent (1–90)") : t("Amount off")}
            prefix={type === "AMOUNT" ? "$" : undefined}
            suffix={type === "PERCENT" ? "%" : undefined}
            min={0}
            value={value}
            onChange={setValue}
          />
        )}
        <NumberInput label={t("Minimum basket")} prefix="$" min={0} value={min} onChange={setMin} />
        <TextInput
          type="date"
          label={t("Last day (optional)")}
          min={localToday()}
          value={expiresOn}
          onChange={(e) => setExpiresOn(e.currentTarget.value)}
        />
        <Button disabled={code.trim().length < 3} loading={create.isPending} onClick={submit}>
          {t("Create code")}
        </Button>
      </Stack>
    </Modal>
  );
}

export function PromoCodesPage() {
  const { data, isLoading } = usePromoCodes();
  const setActive = useSetPromoActive();
  const [opened, setOpened] = useState(false);

  return (
    <Container size="xl" py="md">
      <PageHeader
        eyebrow={t("Marketing")}
        title={t("Promo codes")}
        subtitle={t("Codes customers can type at checkout.")}
        actions={
          <Button leftSection={<IconPlus size={16} />} onClick={() => setOpened(true)}>
            {t("New code")}
          </Button>
        }
      />
      <Box className="surface" p={0} style={{ overflow: "hidden" }}>
        {isLoading ? (
          <Center py={60}>
            <Loader />
          </Center>
        ) : (
          <Table.ScrollContainer minWidth={640}>
            <Table verticalSpacing="md">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>{t("Code")}</Table.Th>
                  <Table.Th>{t("Gives")}</Table.Th>
                  <Table.Th ta="right">{t("Minimum basket")}</Table.Th>
                  <Table.Th>{t("Ends")}</Table.Th>
                  <Table.Th ta="right">{t("Orders")}</Table.Th>
                  <Table.Th ta="right">{t("Active")}</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {(data ?? []).map((p) => (
                  <Table.Tr key={p.id}>
                    <Table.Td>
                      <Badge variant="light" size="lg" radius="sm">
                        {p.code}
                      </Badge>
                    </Table.Td>
                    <Table.Td>{describe(p)}</Table.Td>
                    <Table.Td ta="right">{p.minSubtotal > 0 ? formatMoney(p.minSubtotal) : "—"}</Table.Td>
                    <Table.Td>{p.expiresOn ? formatDate(p.expiresOn) : <Text c="dimmed">{t("No end")}</Text>}</Table.Td>
                    <Table.Td ta="right">{p.timesUsed}</Table.Td>
                    <Table.Td>
                      <Group justify="flex-end">
                        <Switch
                          checked={p.active}
                          aria-label={t("{0} active", p.code)}
                          onChange={(e) => setActive.mutate({ id: p.id, active: e.currentTarget.checked })}
                        />
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Box>
      <NewPromoModal opened={opened} onClose={() => setOpened(false)} />
    </Container>
  );
}
