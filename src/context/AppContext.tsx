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

export interface CurrentUser extends UserSummary {
  email: string;
  gender?: string | null;
}

type DrawerType = null | "search" | "notifications";

interface AppContextValue {
  user: CurrentUser | null;
  authLoading: boolean;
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

export function AppProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [theme, setThemeState] = useState<"light" | "dark">("dark");
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [languageCode, setLanguageCodeState] = useState<string>(DEFAULT_LOCALE);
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

  const applyTheme = useCallback((next: "light" | "dark") => {
    setThemeState(next);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("ig-theme", next);
    }
  }, []);

  const applyLocale = useCallback((next: Locale, rawCode?: string) => {
    const code = rawCode || next;
    setLocaleState(next);
    setLanguageCodeState(code);
    if (typeof document !== "undefined") {
      document.documentElement.lang = code;
      localStorage.setItem("ig-locale", next);
      localStorage.setItem("ig-language-code", code);
    }
  }, []);

  const refreshMe = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
        setUnreadNotifications(data.unreadNotifications ?? 0);
        setUnreadMessages(data.unreadMessages ?? 0);
        if (data.user?.themePreference === "dark" || data.user?.themePreference === "light") {
          applyTheme(data.user.themePreference);
        }
        if (data.user?.languagePreference) {
          const langItem = findOfficialLanguage(data.user.languagePreference);
          applyLocale(langItem.appLocale, langItem.code);
        }
      }
    } catch {
      // ignore network error on startup
    } finally {
      setAuthLoading(false);
    }
  }, [applyTheme, applyLocale]);

  useEffect(() => {
    if (typeof window !== "undefined") {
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
    }
    refreshMe();
  }, [applyTheme, applyLocale, refreshMe]);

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
      applyTheme(next);
      if (user) {
        fetch("/api/users/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ themePreference: next }),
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
      applyLocale(next, next);
      if (user) {
        setUser((prev) => (prev ? { ...prev, languagePreference: next } : prev));
        fetch("/api/users/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ languagePreference: next }),
        }).catch(() => {});
      }
    },
    [applyLocale, user]
  );

  const setLanguageCode = useCallback(
    (code: string) => {
      const langItem = findOfficialLanguage(code);
      applyLocale(langItem.appLocale, langItem.code);
      if (user) {
        setUser((prev) => (prev ? { ...prev, languagePreference: langItem.code } : prev));
        fetch("/api/users/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ languagePreference: langItem.code }),
        }).catch(() => {});
      }
    },
    [applyLocale, user]
  );

  const t = useMemo(() => getMessages(locale), [locale]);

  const toggleDrawer = useCallback((drawer: "search" | "notifications") => {
    setActiveDrawer((prev) => (prev === drawer ? null : drawer));
  }, []);

  const openCreateModal = useCallback((mode: "post" | "story" = "post") => {
    setCreateModalMode(mode);
    setCreateModalOpen(true);
  }, []);

  const closeCreateModal = useCallback(() => {
    setCreateModalOpen(false);
  }, []);

  const openPostModal = useCallback((postId: string) => {
    setActivePostModalId(postId);
  }, []);

  const closePostModal = useCallback(() => {
    setActivePostModalId(null);
  }, []);

  const openShareModal = useCallback((post: PostDTO) => {
    setSharePostTarget(post);
  }, []);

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
