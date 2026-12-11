import type { Locale } from "@/i18n";

export interface OfficialLanguageItem {
  code: string;
  nativeName: string;
  englishName: string;
  /** Mapped app dictionary locale (5 full packs; others fallback cleanly to en) */
  appLocale: Locale;
  isFullPack?: boolean;
}

/**
 * Exact 53 official Instagram 2026 web languages (from instagram.com/language/preferences/)
 */
export const OFFICIAL_LANGUAGES: OfficialLanguageItem[] = [
  { code: "zh-CN", nativeName: "中文(简体)", englishName: "Simplified Chinese", appLocale: "zh-CN", isFullPack: true },
  { code: "af", nativeName: "Afrikaans", englishName: "Afrikaans", appLocale: "en" },
  { code: "ar", nativeName: "العربية", englishName: "Arabic", appLocale: "en" },
  { code: "cs", nativeName: "Čeština", englishName: "Czech", appLocale: "en" },
  { code: "da", nativeName: "Dansk", englishName: "Danish", appLocale: "en" },
  { code: "de", nativeName: "Deutsch", englishName: "German", appLocale: "en" },
  { code: "el", nativeName: "Ελληνικά", englishName: "Greek", appLocale: "en" },
  { code: "en", nativeName: "English", englishName: "English", appLocale: "en", isFullPack: true },
  { code: "en-GB", nativeName: "English (UK)", englishName: "English (UK)", appLocale: "en" },
  { code: "es-ES", nativeName: "Español (España)", englishName: "Spanish (Spain)", appLocale: "en" },
  { code: "es", nativeName: "Español", englishName: "Spanish", appLocale: "en" },
  { code: "fa", nativeName: "فارسی", englishName: "Persian", appLocale: "en" },
  { code: "fi", nativeName: "Suomi", englishName: "Finnish", appLocale: "en" },
  { code: "fr", nativeName: "Français", englishName: "French", appLocale: "en" },
  { code: "he", nativeName: "עברית", englishName: "Hebrew", appLocale: "en" },
  { code: "id", nativeName: "Bahasa Indonesia", englishName: "Indonesian", appLocale: "en" },
  { code: "it", nativeName: "Italiano", englishName: "Italian", appLocale: "en" },
  { code: "ja", nativeName: "日本語", englishName: "Japanese", appLocale: "ja", isFullPack: true },
  { code: "ko", nativeName: "한국어", englishName: "Korean", appLocale: "ko", isFullPack: true },
  { code: "ms", nativeName: "Bahasa Melayu", englishName: "Malay", appLocale: "en" },
  { code: "nb", nativeName: "Norsk", englishName: "Norwegian", appLocale: "en" },
  { code: "nl", nativeName: "Nederlands", englishName: "Dutch", appLocale: "en" },
  { code: "pl", nativeName: "Polski", englishName: "Polish", appLocale: "en" },
  { code: "pt-BR", nativeName: "Português (Brasil)", englishName: "Portuguese (Brazil)", appLocale: "en" },
  { code: "pt-PT", nativeName: "Português (Portugal)", englishName: "Portuguese (Portugal)", appLocale: "en" },
  { code: "ru", nativeName: "Русский", englishName: "Russian", appLocale: "en" },
  { code: "sv", nativeName: "Svenska", englishName: "Swedish", appLocale: "en" },
  { code: "th", nativeName: "ภาษาไทย", englishName: "Thai", appLocale: "en" },
  { code: "tl", nativeName: "Filipino", englishName: "Filipino", appLocale: "en" },
  { code: "tr", nativeName: "Türkçe", englishName: "Turkish", appLocale: "en" },
  { code: "zh-TW", nativeName: "中文(繁體)", englishName: "Traditional Chinese (Taiwan)", appLocale: "zh-TW", isFullPack: true },
  { code: "zh-HK", nativeName: "中文(香港)", englishName: "Traditional Chinese (Hong Kong)", appLocale: "zh-TW" },
  { code: "bn", nativeName: "বাংলা", englishName: "Bengali", appLocale: "en" },
  { code: "gu", nativeName: "ગુજરાતી", englishName: "Gujarati", appLocale: "en" },
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi", appLocale: "en" },
  { code: "hr", nativeName: "Hrvatski", englishName: "Croatian", appLocale: "en" },
  { code: "hu", nativeName: "Magyar", englishName: "Hungarian", appLocale: "en" },
  { code: "kn", nativeName: "ಕನ್ನಡ", englishName: "Kannada", appLocale: "en" },
  { code: "ml", nativeName: "മലയാളം", englishName: "Malayalam", appLocale: "en" },
  { code: "mr", nativeName: "मराठी", englishName: "Marathi", appLocale: "en" },
  { code: "ne", nativeName: "नेपाली", englishName: "Nepali", appLocale: "en" },
  { code: "pa", nativeName: "ਪੰਜਾਬੀ", englishName: "Punjabi", appLocale: "en" },
  { code: "si", nativeName: "සිංහල", englishName: "Sinhala", appLocale: "en" },
  { code: "sk", nativeName: "Slovenčina", englishName: "Slovak", appLocale: "en" },
  { code: "ta", nativeName: "தமிழ்", englishName: "Tamil", appLocale: "en" },
  { code: "te", nativeName: "తెలుగు", englishName: "Telugu", appLocale: "en" },
  { code: "ur", nativeName: "اردو", englishName: "Urdu", appLocale: "en" },
  { code: "vi", nativeName: "Tiếng Việt", englishName: "Vietnamese", appLocale: "en" },
  { code: "bg", nativeName: "Български", englishName: "Bulgarian", appLocale: "en" },
  { code: "fr-CA", nativeName: "Français (Canada)", englishName: "French (Canada)", appLocale: "en" },
  { code: "ro", nativeName: "Română", englishName: "Romanian", appLocale: "en" },
  { code: "sr", nativeName: "Српски", englishName: "Serbian", appLocale: "en" },
  { code: "uk", nativeName: "Українська", englishName: "Ukrainian", appLocale: "en" },
];

export function findOfficialLanguage(code: string | null | undefined): OfficialLanguageItem {
  if (!code) return OFFICIAL_LANGUAGES[0];
  return (
    OFFICIAL_LANGUAGES.find((l) => l.code === code) ??
    OFFICIAL_LANGUAGES.find((l) => l.appLocale === code) ??
    OFFICIAL_LANGUAGES[0]
  );
}
