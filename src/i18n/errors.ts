import { lang, tr } from "./index";

/** Messages the server builds around a name or a number. */
const PATTERNS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^Only (\d+) of (.+) in stock$/, (m) => `${tr(m[2])}: в наличии только ${m[1]}`],
  [/^Not enough stock for (.+)$/, (m) => `${tr(m[1])}: не хватает на складе`],
  [/^Product "(.+)" is not available$/, (m) => `${tr(m[1])}: сейчас недоступен`],
  [/^This code needs a basket of at least \$(.+)$/, (m) => `Этот код действует для корзины от $${m[1]}`],
];

/** An API error message in the current language; unknown ones stay as the server wrote them. */
export function translateError(message: string): string {
  if (lang !== "ru") return message;
  for (const [pattern, build] of PATTERNS) {
    const match = message.match(pattern);
    if (match) return build(match);
  }
  return tr(message);
}
