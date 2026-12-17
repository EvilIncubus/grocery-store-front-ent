import { t } from "@/i18n";
import { Group, Text } from "@mantine/core";
import { Link } from "react-router-dom";

/** The basket-with-leaf mark. Pure SVG so it stays crisp at any size. */
export function LogoMark({ size = 36, inverted = false }: { size?: number; inverted?: boolean }) {
  const bg = inverted ? "#FBF8F2" : "#1a4b32";
  const fg = inverted ? "#1a4b32" : "#FBF8F2";
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="14" fill={bg} />
      <path d="M24 9c6 1 9 6 8 12-6-1-9-6-8-12Z" fill="#7cbd99" />
      <path d="M24 9c-1 6 1 10 5 12" stroke={bg} strokeWidth="1.6" fill="none" opacity="0.5" />
      <path d="M10 22h28l-3.2 14.4A4 4 0 0 1 30.9 40H17.1a4 4 0 0 1-3.9-3.6L10 22Z" fill={fg} />
      <path d="M17 27v8M24 27v8M31 27v8" stroke={bg} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="37.5" cy="14.5" r="4.5" fill="#f97b17" />
    </svg>
  );
}

/** Mark + wordmark, linking home. */
export function Logo({ inverted = false, to = "/", suffix }: { inverted?: boolean; to?: string; suffix?: string }) {
  return (
    <Link to={to} style={{ textDecoration: "none", display: "inline-flex", flex: "none" }} aria-label={t("Groceries Story home")}>
      <Group gap={10} wrap="nowrap">
      <LogoMark inverted={inverted} />
      <Text
        className="logo-wordmark"
        ff="heading"
        fw={650}
        fz={21}
        lh={1}
        c={inverted ? "#FBF8F2" : "var(--brand-text)"}
        style={{ letterSpacing: "-0.03em", whiteSpace: "nowrap" }}
      >
        {t("Groceries")}<Text span inherit c="tangerine.6" fs="italic">{" "}{t("Story")}</Text>
        {suffix && (
          <Text span ff="text" fz={11} fw={700} c="dimmed" ml={8} tt="uppercase" style={{ letterSpacing: "0.12em" }}>
            {suffix}
          </Text>
        )}
      </Text>
      </Group>
    </Link>
  );
}
