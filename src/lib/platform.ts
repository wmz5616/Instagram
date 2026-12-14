"use client";

export type ClientPlatform = "ios" | "web";

function writePlatformCookie(val: ClientPlatform | "") {
  try {
    if (!val) {
      document.cookie = "ig_platform=; path=/; max-age=0; SameSite=Lax";
    } else {
      document.cookie = `ig_platform=${val}; path=/; max-age=31536000; SameSite=Lax`;
    }
  } catch {
    // ignore cookie restrictions
  }
}

/**
 * Detects whether the current client is an iPhone / iPad / iOS browser,
 * Chrome DevTools iOS emulation (UA contains iPhone/iPad/iPod),
 * or explicitly overridden via `?platform=ios` / `?platform=web` / `?platform=auto`.
 * Persists explicit overrides in localStorage + cookie so closing/reopening browser keeps preference.
 */
export function detectClientPlatform(): ClientPlatform {
  if (typeof window === "undefined") return "web";

  try {
    const params = new URLSearchParams(window.location.search);
    const param = params.get("platform") || (params.get("ios") === "1" ? "ios" : null);
    if (param === "auto") {
      localStorage.removeItem("ig-platform-override");
      sessionStorage.removeItem("ig-platform-override");
      writePlatformCookie("");
    } else if (param === "ios" || param === "web") {
      localStorage.setItem("ig-platform-override", param);
      writePlatformCookie(param);
      return param;
    }

    const stored =
      localStorage.getItem("ig-platform-override") ||
      sessionStorage.getItem("ig-platform-override");
    if (stored === "ios" || stored === "web") {
      return stored;
    }
  } catch {
    // Ignore storage access restrictions
  }

  const ua = navigator.userAgent || "";
  const isIOSUA = /iPhone|iPad|iPod/i.test(ua);
  const isIPadOSDesktopUA =
    navigator.platform === "MacIntel" &&
    typeof navigator.maxTouchPoints === "number" &&
    navigator.maxTouchPoints > 1;

  return isIOSUA || isIPadOSDesktopUA ? "ios" : "web";
}
