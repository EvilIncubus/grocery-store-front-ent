const money = new Intl.NumberFormat(locale, { style: "currency", currency: "USD" });

export function formatMoney(amount: number): string {
  return money.format(amount);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Today as yyyy-mm-dd in the viewer's time zone. */
export function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Whole days from today (viewer's time zone) to a yyyy-mm-dd date; negative when it has passed. */
export function daysUntil(date: string): number {
  const at = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
  return Math.round((at(date.slice(0, 10)) - at(localToday())) / 86_400_000);
}import { locale } from "@/i18n";

