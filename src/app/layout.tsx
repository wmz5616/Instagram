import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { AppProvider } from "@/context/AppContext";
import { DEFAULT_LOCALE, isValidLocale, type Locale } from "@/i18n";
import { findOfficialLanguage } from "@/lib/settings-catalog";
import { getCurrentUser } from "@/lib/auth";
import PwaRegister from "@/components/PwaRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "Instagram",
  description: "Share photos, stories, reels, and messages with friends.",
  manifest: "/manifest.webmanifest",
  icons: {
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "Instagram",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1014" },
  ],
};

const PLATFORM_INIT_SCRIPT = `(function(){try{var p=new URLSearchParams(location.search);var o=p.get('platform')||(p.get('ios')==='1'?'ios':null);if(o==='auto'){localStorage.removeItem('ig-platform-override');sessionStorage.removeItem('ig-platform-override');document.cookie='ig_platform=; path=/; max-age=0; SameSite=Lax';o=null;}else if(o==='ios'||o==='web'){localStorage.setItem('ig-platform-override',o);document.cookie='ig_platform='+o+'; path=/; max-age=31536000; SameSite=Lax';}else{o=localStorage.getItem('ig-platform-override')||sessionStorage.getItem('ig-platform-override');}var isIOS=o==='ios'||(o!=='web'&&(/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)));document.documentElement.setAttribute('data-platform',isIOS?'ios':'web');var th=localStorage.getItem('ig-theme');if(th==='light'||th==='dark'){document.documentElement.setAttribute('data-theme',th);}var lc=localStorage.getItem('ig-language-code');if(lc){document.documentElement.lang=lc;}var rm=localStorage.getItem('ig-reduce-motion');if(rm==='1'){document.documentElement.setAttribute('data-reduce-motion','true');}}catch(e){}})();`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [cookieStore, currentUser] = await Promise.all([
    cookies(),
    getCurrentUser().catch(() => null),
  ]);

  const cookieTheme = cookieStore.get("ig_theme")?.value;
  const userTheme = currentUser?.themePreference;
  const initialTheme: "light" | "dark" =
    userTheme === "light" || userTheme === "dark"
      ? userTheme
      : cookieTheme === "light" || cookieTheme === "dark"
      ? cookieTheme
      : "dark";

  const cookieLangCode = cookieStore.get("ig_lang")?.value;
  const cookieLocale = cookieStore.get("ig_locale")?.value;
  const rawLang =
    currentUser?.languagePreference ||
    cookieLangCode ||
    (isValidLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE);
  const langItem = findOfficialLanguage(rawLang);
  const initialLocale: Locale = langItem.appLocale;
  const initialLanguageCode = langItem.code;

  const cookiePlatform = cookieStore.get("ig_platform")?.value;
  const initialPlatform: "ios" | "web" = cookiePlatform === "ios" ? "ios" : "web";

  const userSettings = (currentUser?.settingsJson || {}) as Record<string, unknown>;
  const initialReduceMotion = Boolean(userSettings.reduceMotion);

  return (
    <html
      lang={initialLanguageCode}
      data-theme={initialTheme}
      data-platform={initialPlatform}
      data-reduce-motion={initialReduceMotion ? "true" : undefined}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PLATFORM_INIT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Grand+Hotel&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <PwaRegister />
        <AppProvider
          initialTheme={initialTheme}
          initialLocale={initialLocale}
          initialLanguageCode={initialLanguageCode}
          initialPlatform={initialPlatform}
        >
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
