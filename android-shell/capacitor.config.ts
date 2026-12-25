import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.supernanyuan.instagram",
  appName: "Instagram",
  webDir: "www",
  backgroundColor: "#0c1014",
  server: {
    url: "https://supernanyuan.com",
    cleartext: false,
    androidScheme: "https",
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
