import { useState } from "react";
import { Anchor, Button, Group, Paper, Text } from "@mantine/core";
import { Link, useLocation } from "react-router-dom";
import { t } from "@/i18n";
import classes from "./PrivacyNotice.module.css";

const KEY = "gs_privacy_seen";

const seen = () => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};

/**
 * Tells first-time visitors that visits are recorded. It informs rather than asks for consent: the site sets no
 * tracking or advertising cookies. If any are ever added, they need a real opt-in choice here.
 */
export function PrivacyNotice() {
  const [open, setOpen] = useState(() => !seen());
  const { pathname } = useLocation();
  if (!open || pathname === "/privacy") return null;

  const close = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // Storage is blocked: the message simply shows again next time.
    }
    setOpen(false);
  };

  return (
    <Paper component="section" aria-label={t("Privacy")} className={classes.notice} shadow="xl" radius="lg" p="md" withBorder data-testid="privacy-notice">
      <Text fz="sm">
        {t("We record visits, including your IP address, for 30 days to run and protect this demo shop. No advertising or tracking cookies.")}
      </Text>
      <Group justify="space-between" mt="sm">
        <Anchor component={Link} to="/privacy" fz="sm">
          {t("How we use your data")}
        </Anchor>
        <Button size="sm" onClick={close} data-testid="privacy-notice-close">
          {t("Got it")}
        </Button>
      </Group>
    </Paper>
  );
}
