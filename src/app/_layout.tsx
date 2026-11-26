import "@/global.css";
import "@/shared/i18n/i18n";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { useDeviceLanguageSync } from "@/shared/i18n/use-device-language-sync";
import { ThemeProvider } from "@/shared/theme/theme-provider";

export default function RootLayout() {
  useDeviceLanguageSync();

  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
