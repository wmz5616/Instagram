import { zhCN } from "./locales/zh-CN";
import { zhTW } from "./locales/zh-TW";
import { en } from "./locales/en";
import { ja } from "./locales/ja";
import { ko } from "./locales/ko";
import { DEFAULT_LOCALE, LOCALE_OPTIONS, type Locale, type Messages } from "./types";

export { DEFAULT_LOCALE, LOCALE_OPTIONS };
export type { Locale, Messages };

const DICTIONARIES: Record<Locale, Messages> = {
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  en,
  ja,
  ko,
};

export function isValidLocale(val: unknown): val is Locale {
  return typeof val === "string" && val in DICTIONARIES;
}

export function getMessages(locale: Locale): Messages {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export function fmt(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`
  );
}

export function getLocaleDisplayName(locale: Locale): string {
  return (
    LOCALE_OPTIONS.find((opt) => opt.code === locale)?.nativeName ??
    LOCALE_OPTIONS[0].nativeName
  );
}
