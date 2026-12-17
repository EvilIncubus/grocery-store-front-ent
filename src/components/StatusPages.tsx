import { t } from "@/i18n";
import { Button, Stack, Text, Title } from "@mantine/core";
import { Link } from "react-router-dom";
import { Logo } from "@/components/brand/Logo";
import lost from "@/assets/art/donut.svg";
import locked from "@/assets/art/honey.svg";

function StatusPage({ code, title, text, art }: { code: string; title: string; text: string; art: string }) {
  return (
    <Stack align="center" justify="center" mih="100vh" gap="md" p="xl" ta="center">
      <Logo />
      <img src={art} alt="" width={180} style={{ borderRadius: 40, transform: "rotate(-8deg)", marginTop: 32, boxShadow: "var(--mantine-shadow-lg)" }} />
      <Text className="price" fz={72} c="tangerine.6" lh={1} mt="md">
        {code}
      </Text>
      <Title order={2}>{title}</Title>
      <Text c="dimmed" maw={380}>
        {text}
      </Text>
      <Button component={Link} to="/" size="lg" mt="sm">
        {t("Back to the shop")}
      </Button>
    </Stack>
  );
}

export function NotFound() {
  return <StatusPage code="404" title={t("This shelf is empty")} text={t("The page you are looking for has been moved, sold out or never existed.")} art={lost} />;
}

export function Forbidden() {
  return <StatusPage code="403" title={t("Staff only beyond this point")} text={t("You don't have access to this page.")} art={locked} />;
}
