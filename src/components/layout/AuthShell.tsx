import { t } from "@/i18n";
import type { ReactNode } from "react";
import { Stack, Text, Title } from "@mantine/core";
import strawberries from "@/assets/art/strawberries.svg";
import croissant from "@/assets/art/croissant.svg";
import avocado from "@/assets/art/avocado.svg";
import cheddar from "@/assets/art/cheddar.svg";
import peaches from "@/assets/art/peaches.svg";
import milk from "@/assets/art/milk-whole.svg";
import coffee from "@/assets/art/coffee.svg";
import pizza from "@/assets/art/pizza.svg";
import classes from "./AuthShell.module.css";

const ART = [strawberries, croissant, avocado, cheddar, milk, peaches, pizza, coffee];

/** Split screen for log in / sign up: illustrated brand panel on the left, the form on the right. */
export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className={classes.wrap}>
      <aside className={classes.art} aria-hidden="true">
        <div className={classes.grid}>
          {ART.map((src) => (
            <img key={src} src={src} alt="" />
          ))}
        </div>
        <Stack gap="sm" maw={440}>
          <Title order={2} c="#fbf8f2" fz={40}>
            {t("Your weekly shop,")}{" "}<em style={{ color: "var(--mantine-color-tangerine-4)" }}>{t("sorted.")}</em>
          </Title>
          <Text c="#cfe0d5" fz="md" lh={1.6}>
            {t("Save your addresses, reorder favourites and follow every order from basket to doorstep.")}
          </Text>
        </Stack>
      </aside>
      <section className={classes.form}>
        <div className={`${classes.panel} rise`}>
          <span className="eyebrow">{eyebrow}</span>
          <Title order={1} fz={44} mt={8}>
            {title}
          </Title>
          <Text c="dimmed" mt={8} mb={32}>
            {subtitle}
          </Text>
          {children}
          {footer && (
            <Text ta="center" mt="xl" size="sm" c="dimmed">
              {footer}
            </Text>
          )}
        </div>
      </section>
    </div>
  );
}
