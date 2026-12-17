import { ru, ruPlurals } from "./ru";
import { catalogRu } from "./catalog.ru";

export type Lang = "en" | "ru";

const KEY = "gs_lang";

const stored = (): Lang => {
  try {
    return localStorage.getItem(KEY) === "ru" ? "ru" : "en";
  } catch {
    return "en";
  }
};

/** Read once: switching language reloads the page, so constants built at import time are right too. */
export const lang: Lang = stored();
export const locale = lang === "ru" ? "ru-RU" : "en-US";
document.documentElement.lang = lang;

export function setLang(next: Lang) {
  localStorage.setItem(KEY, next);
  window.location.reload();
}

const fill = (text: string, args: unknown[]) => text.replace(/\{(\d)\}/g, (_, i) => String(args[Number(i)] ?? ""));

/** Interface text. The English sentence is the key; {0}, {1} are filled from the arguments. */
export function t(text: string, ...args: unknown[]): string {
  return fill(lang === "ru" ? (ru[text] ?? text) : text, args);
}

const rules = new Intl.PluralRules("ru-RU");

/** The word that goes with a number: plural(2, "item", "items") is "items", or "товара". */
export function plural(n: number, one: string, many: string): string {
  if (lang !== "ru") return n === 1 ? one : many;
  const forms = ruPlurals[one];
  if (!forms) return many;
  const rule = rules.select(n);
  return rule === "one" ? forms[0] : rule === "few" ? forms[1] : forms[2];
}

/**
 * Shop content that comes from the database (product names, descriptions, aisles, recipes).
 * Anything added by staff and not in the dictionary stays as written.
 */
export function tr(text: string | null | undefined): string {
  if (!text) return "";
  return lang === "ru" ? (catalogRu[text] ?? ru[text] ?? text) : text;
}
