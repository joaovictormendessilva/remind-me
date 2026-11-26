import "@/global.css";
import "@/shared/i18n/i18n";

import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

import { fonts } from "@/shared/constants/fonts";
import { useDeviceLanguageSync } from "@/shared/i18n/use-device-language-sync";
import { ThemeProvider } from "@/shared/theme/theme-provider";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useDeviceLanguageSync();

  const [fontsLoaded, fontsError] = useFonts({
    [fonts.regular]: require("@/shared/assets/fonts/manrope/Manrope-Regular.ttf"),
    [fonts.medium]: require("@/shared/assets/fonts/manrope/Manrope-Medium.ttf"),
    [fonts.semibold]: require("@/shared/assets/fonts/manrope/Manrope-SemiBold.ttf"),
    [fonts.bold]: require("@/shared/assets/fonts/manrope/Manrope-Bold.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded || fontsError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontsError]);

  if (!fontsLoaded && !fontsError) {
    return null;
  }

  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
