import { ActionIcon } from "@mantine/core";
import { lang, setLang } from "@/i18n";

/** Shows the language you would switch to. */
export function LangSwitch() {
  const next = lang === "en" ? "ru" : "en";
  return (
    <ActionIcon
      variant="subtle"
      color="ink"
      size={40}
      radius="xl"
      fz={13}
      fw={800}
      aria-label={next === "ru" ? "Переключить на русский" : "Switch to English"}
      data-testid="lang-switch"
      onClick={() => setLang(next)}
    >
      {next.toUpperCase()}
    </ActionIcon>
  );
}
