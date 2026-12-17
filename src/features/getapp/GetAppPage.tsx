import { useEffect, useState } from "react";
import { Badge, Box, Button, Container, Group, List, SimpleGrid, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { IconBrandAndroid, IconBrandApple, IconDeviceMobileCheck, IconDownload, IconShare2, IconSquarePlus } from "@tabler/icons-react";
import { QRCodeSVG } from "qrcode.react";
import { t } from "@/i18n";
import { LogoMark } from "@/components/brand/Logo";

export const APK_URL = "https://github.com/EvilIncubus/grocery-mobile/releases/latest/download/groceries-story.apk";

type Device = "android" | "ios" | "desktop";

function detect(): Device {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return "android";
  // iPadOS reports itself as a Mac, but has a touch screen
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  return "desktop";
}

export const installed = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
}

/** Android: download the APK. iPhone: put the website on the Home Screen. */
export function GetAppPage() {
  const [device] = useState(detect);
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  useEffect(() => {
    const keep = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", keep);
    return () => {
      window.removeEventListener("beforeinstallprompt", keep);
    };
  }, []);
  const pageUrl = `${window.location.origin}/app`;

  return (
    <Container size="lg" py={48}>
      <Stack align="center" gap="sm" mb={40} ta="center">
        <LogoMark size={72} />
        <span className="eyebrow">{t("Get the app")}</span>
        <Title order={1}>
          {t("Take the shop")} <em>{t("with you")}</em>
        </Title>
        <Text c="dimmed" maw={560}>
          {t("Your basket, orders and favourites in one tap from your home screen. Free, and no app store needed.")}
        </Text>
        {installed() && (
          <Badge size="lg" color="forest" leftSection={<IconDeviceMobileCheck size={16} />}>
            {t("You are using the installed app")}
          </Badge>
        )}
      </Stack>

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        <Box className="surface" p="xl" data-testid="get-android" style={device === "android" ? { borderColor: "var(--mantine-color-forest-5)", borderWidth: 2 } : undefined}>
          <Group mb="md">
            <ThemeIcon size={48} radius="xl" color="forest" variant="light">
              <IconBrandAndroid size={28} />
            </ThemeIcon>
            <div>
              <Title order={3}>Android</Title>
              <Text c="dimmed" fz="sm">
                {t("A real app, installed from this site")}
              </Text>
            </div>
          </Group>
          <List spacing="xs" type="ordered" mb="lg">
            <List.Item>{t("Download the app file (about 30 MB).")}</List.Item>
            <List.Item>{t("Open it from the notification or your Downloads.")}</List.Item>
            <List.Item>{t("The first time, Android asks to allow installs from your browser: allow it, then tap Install.")}</List.Item>
          </List>
          <Group align="center" gap="xl">
            <Button component="a" href={APK_URL} size="md" leftSection={<IconDownload size={18} />} color="tangerine" data-testid="download-apk">
              {t("Download for Android")}
            </Button>
            {device === "desktop" && (
              <Stack gap={4} align="center">
                <QRCodeSVG value={APK_URL} size={112} bgColor="transparent" fgColor="currentColor" />
                <Text fz="xs" c="dimmed">
                  {t("Scan with your phone")}
                </Text>
              </Stack>
            )}
          </Group>
          {prompt && (
            <Button mt="md" variant="subtle" onClick={() => prompt.prompt()}>
              {t("Or add the website to your home screen")}
            </Button>
          )}
        </Box>

        <Box className="surface" p="xl" data-testid="get-ios" style={device === "ios" ? { borderColor: "var(--mantine-color-forest-5)", borderWidth: 2 } : undefined}>
          <Group mb="md">
            <ThemeIcon size={48} radius="xl" color="dark" variant="light">
              <IconBrandApple size={28} />
            </ThemeIcon>
            <div>
              <Title order={3}>iPhone & iPad</Title>
              <Text c="dimmed" fz="sm">
                {t("The shop on your Home Screen, full screen like an app")}
              </Text>
            </div>
          </Group>
          <List spacing="sm" type="ordered" mb="lg">
            <List.Item>{t("Open this page in Safari on your iPhone.")}</List.Item>
            <List.Item>
              <Group gap={6} wrap="nowrap">
                <span>{t("Tap the Share button")}</span>
                <IconShare2 size={18} />
              </Group>
            </List.Item>
            <List.Item>
              <Group gap={6} wrap="nowrap">
                <span>{t("Choose “Add to Home Screen”")}</span>
                <IconSquarePlus size={18} />
              </Group>
            </List.Item>
            <List.Item>{t("Tap Add. The Groceries icon appears next to your other apps.")}</List.Item>
          </List>
          {device !== "ios" && (
            <Stack gap={4} align="center" w="fit-content">
              <QRCodeSVG value={pageUrl} size={112} bgColor="transparent" fgColor="currentColor" />
              <Text fz="xs" c="dimmed">
                {t("Scan with your iPhone camera")}
              </Text>
            </Stack>
          )}
        </Box>
      </SimpleGrid>
    </Container>
  );
}
