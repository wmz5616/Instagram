"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { useRouter } from "next/navigation";
import type { UserSummary, PostDTO, MessageDTO } from "@/types/instagram";
import {
  DEFAULT_LOCALE,
  getMessages,
  isValidLocale,
  type Locale,
  type Messages,
} from "@/i18n";
import { findOfficialLanguage } from "@/lib/settings-catalog";
import { detectClientPlatform } from "@/lib/platform";

export interface CurrentUser extends UserSummary {
  email: string;
  gender?: string | null;
}

type DrawerType = null | "search" | "notifications";

interface AppContextValue {
  user: CurrentUser | null;
  authLoading: boolean;
  isIOS: boolean;
  theme: "light" | "dark";
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  languageCode: string;
  setLanguageCode: (code: string) => void;
  t: Messages;
  unreadNotifications: number;
  setUnreadNotifications: React.Dispatch<React.SetStateAction<number>>;
  unreadMessages: number;
  setUnreadMessages: React.Dispatch<React.SetStateAction<number>>;
  activeDrawer: DrawerType;
  setActiveDrawer: (drawer: DrawerType) => void;
  toggleDrawer: (drawer: "search" | "notifications") => void;
  createModalOpen: boolean;
  createModalMode: "post" | "story";
  openCreateModal: (mode?: "post" | "story") => void;
  closeCreateModal: () => void;
  activePostModalId: string | null;
  openPostModal: (postId: string) => void;
  closePostModal: () => void;
  sharePostTarget: PostDTO | null;
  openShareModal: (post: PostDTO) => void;
  closeShareModal: () => void;
  feedVersion: number;
  bumpFeedVersion: () => void;
  storyVersion: number;
  bumpStoryVersion: () => void;
  refreshMe: () => Promise<void>;
  switchAccount: (username: string) => Promise<void>;
  logout: () => Promise<void>;
  subscribeRealtimeMessage: (
    cb: (data: { conversationId: string; message: MessageDTO }) => void
  ) => () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function writePrefCookie(name: string, value: string) {
  try {
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // ignore cookie write errors
  }
}

interface AppProviderProps {
  children: React.ReactNode;
  initialTheme?: "light" | "dark";
  initialLocale?: Locale;
  initialLanguageCode?: string;
  initialPlatform?: "ios" | "web";
}

export function AppProvider({
  children,
  initialTheme = "light",
  initialLocale = DEFAULT_LOCALE,
  initialLanguageCode = DEFAULT_LOCALE,
  initialPlatform = "web",
}: AppProviderProps) {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isIOS, setIsIOS] = useState(initialPlatform === "ios");
  const [theme, setThemeState] = useState<"light" | "dark">(initialTheme);
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [languageCode, setLanguageCodeState] = useState<string>(initialLanguageCode);

  useEffect(() => {
    const platform = detectClientPlatform();
    const ios = platform === "ios";
    setIsIOS(ios);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-platform", platform);
    }
  }, []);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [activeDrawer, setActiveDrawer] = useState<DrawerType>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createModalMode, setCreateModalMode] = useState<"post" | "story">("post");
  const [activePostModalId, setActivePostModalId] = useState<string | null>(null);
  const [sharePostTarget, setSharePostTarget] = useState<PostDTO | null>(null);
  const [feedVersion, setFeedVersion] = useState(0);
  const [storyVersion, setStoryVersion] = useState(0);

  const messageListenersRef = useRef(
    new Set<(data: { conversationId: string; message: MessageDTO }) => void>()
  );
  const prefWriteSeqRef = useRef(0);

  const applyTheme = useCallback((next: "light" | "dark") => {
    setThemeState(next);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("ig-theme", next);
      } catch {
        // ignore storage errors
      }
      writePrefCookie("ig_theme", next);
    }
  }, []);

  const applyLocale = useCallback((next: Locale, rawCode?: string) => {
    const code = rawCode || next;
    setLocaleState(next);
    setLanguageCodeState(code);
    if (typeof document !== "undefined") {
      document.documentElement.lang = code;
      try {
        localStorage.setItem("ig-locale", next);
        localStorage.setItem("ig-language-code", code);
      } catch {
        // ignore storage errors
      }
      writePrefCookie("ig_locale", next);
      writePrefCookie("ig_lang", code);
    }
  }, []);

  const applyReduceMotion = useCallback((reduce: boolean) => {
    if (typeof document !== "undefined") {
      if (reduce) {
        document.documentElement.setAttribute("data-reduce-motion", "true");
      } else {
        document.documentElement.removeAttribute("data-reduce-motion");
      }
      try {
        localStorage.setItem("ig-reduce-motion", reduce ? "1" : "0");
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const refreshMe = useCallback(async () => {
    const seqAtStart = prefWriteSeqRef.current;
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
        setUnreadNotifications(data.unreadNotifications ?? 0);
        setUnreadMessages(data.unreadMessages ?? 0);
        // Only apply server preferences if no newer local write happened while /api/auth/me was in-flight
        if (seqAtStart === prefWriteSeqRef.current) {
          if (data.user?.themePreference === "dark" || data.user?.themePreference === "light") {
            applyTheme(data.user.themePreference);
          }
          if (data.user?.languagePreference) {
            const langItem = findOfficialLanguage(data.user.languagePreference);
            applyLocale(langItem.appLocale, langItem.code);
          }
          if (data.user?.settingsJson && typeof data.user.settingsJson === "object") {
            applyReduceMotion(Boolean((data.user.settingsJson as Record<string, unknown>).reduceMotion));
          }
        }
      }
    } catch {
      // ignore network error on startup
    } finally {
      setAuthLoading(false);
    }
  }, [applyTheme, applyLocale, applyReduceMotion]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const savedTheme = localStorage.getItem("ig-theme");
        if (savedTheme === "dark" || savedTheme === "light") {
          applyTheme(savedTheme);
        }
        const savedLangCode = localStorage.getItem("ig-language-code");
        const savedLocale = localStorage.getItem("ig-locale");
        if (savedLangCode) {
          const langItem = findOfficialLanguage(savedLangCode);
          applyLocale(langItem.appLocale, langItem.code);
        } else if (isValidLocale(savedLocale)) {
          applyLocale(savedLocale, savedLocale);
        }
        const savedReduceMotion = localStorage.getItem("ig-reduce-motion");
        if (savedReduceMotion === "1") {
          applyReduceMotion(true);
        }
      } catch {
        // ignore storage access errors
      }
    }
    refreshMe();
  }, [applyTheme, applyLocale, applyReduceMotion, refreshMe]);

  // SSE Realtime connection
  useEffect(() => {
    if (!user) return;
    const source = new EventSource("/api/realtime/stream");

    source.addEventListener("notification", () => {
      setUnreadNotifications((c) => c + 1);
    });

    source.addEventListener("message", (evt) => {
      try {
        const data = JSON.parse((evt as MessageEvent).data);
        setUnreadMessages((c) => c + 1);
        messageListenersRef.current.forEach((cb) => cb(data));
      } catch {
        // ignore parse error
      }
    });

    return () => {
      source.close();
    };
  }, [user]);

  const setTheme = useCallback(
    (next: "light" | "dark") => {
      prefWriteSeqRef.current += 1;
      applyTheme(next);
      setUser((prev) => (prev ? { ...prev, themePreference: next } : prev));
      if (user) {
        fetch("/api/users/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ themePreference: next }),
          keepalive: true,
        }).catch(() => {});
      }
    },
    [applyTheme, user]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "light" ? "dark" : "light");
  }, [theme, setTheme]);

  const setLocale = useCallback(
    (next: Locale) => {
      prefWriteSeqRef.current += 1;
      applyLocale(next, next);
      if (user) {
        setUser((prev) => (prev ? { ...prev, languagePreference: next } : prev));
        fetch("/api/users/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ languagePreference: next }),
          keepalive: true,
        }).catch(() => {});
      }
    },
    [applyLocale, user]
  );

  const setLanguageCode = useCallback(
    (code: string) => {
      prefWriteSeqRef.current += 1;
      const langItem = findOfficialLanguage(code);
      applyLocale(langItem.appLocale, langItem.code);
      if (user) {
        setUser((prev) => (prev ? { ...prev, languagePreference: langItem.code } : prev));
        fetch("/api/users/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ languagePreference: langItem.code }),
          keepalive: true,
        }).catch(() => {});
      }
    },
    [applyLocale, user]
  );

  const t = useMemo(() => getMessages(locale), [locale]);

  const toggleDrawer = useCallback(
    (drawer: "search" | "notifications") => {
      if (drawer === "notifications" && !user) {
        router.push("/login");
        return;
      }
      setActiveDrawer((prev) => (prev === drawer ? null : drawer));
    },
    [user, router]
  );

  const openCreateModal = useCallback(
    (mode: "post" | "story" = "post") => {
      if (!user) {
        router.push("/login");
        return;
      }
      setCreateModalMode(mode);
      setCreateModalOpen(true);
    },
    [user, router]
  );

  const closeCreateModal = useCallback(() => {
    setCreateModalOpen(false);
  }, []);

  const openPostModal = useCallback(
    (postId: string) => {
      if (!user) {
        router.push("/login");
        return;
      }
      setActivePostModalId(postId);
    },
    [user, router]
  );

  const closePostModal = useCallback(() => {
    setActivePostModalId(null);
  }, []);

  const openShareModal = useCallback(
    (post: PostDTO) => {
      if (!user) {
        router.push("/login");
        return;
      }
      setSharePostTarget(post);
    },
    [user, router]
  );

  const closeShareModal = useCallback(() => {
    setSharePostTarget(null);
  }, []);

  const bumpFeedVersion = useCallback(() => {
    setFeedVersion((v) => v + 1);
  }, []);

  const bumpStoryVersion = useCallback(() => {
    setStoryVersion((v) => v + 1);
  }, []);

  const switchAccount = useCallback(
    async (username: string) => {
      const res = await fetch("/api/auth/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      if (res.ok) {
        await refreshMe();
        setFeedVersion((v) => v + 1);
        setStoryVersion((v) => v + 1);
        setActiveDrawer(null);
        router.refresh();
      }
    },
    [refreshMe, router]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setUnreadNotifications(0);
    setUnreadMessages(0);
    setActiveDrawer(null);
    router.push("/login");
  }, [router]);

  const subscribeRealtimeMessage = useCallback(
    (cb: (data: { conversationId: string; message: MessageDTO }) => void) => {
      messageListenersRef.current.add(cb);
      return () => {
        messageListenersRef.current.delete(cb);
      };
    },
    []
  );

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        isIOS,
        theme,
        toggleTheme,
        setTheme,
        locale,
        setLocale,
        languageCode,
        setLanguageCode,
        t,
        unreadNotifications,
        setUnreadNotifications,
        unreadMessages,
        setUnreadMessages,
        activeDrawer,
        setActiveDrawer,
        toggleDrawer,
        createModalOpen,
        createModalMode,
        openCreateModal,
        closeCreateModal,
        activePostModalId,
        openPostModal,
        closePostModal,
        sharePostTarget,
        openShareModal,
        closeShareModal,
        feedVersion,
        bumpFeedVersion,
        storyVersion,
        bumpStoryVersion,
        refreshMe,
        switchAccount,
        logout,
        subscribeRealtimeMessage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
