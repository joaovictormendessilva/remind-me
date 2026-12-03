import "@/global.css";
import "@/shared/i18n/i18n";

import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { RoutineMemoryProvider } from "@/features/routine/model/routine-memory-provider";
import { fonts } from "@/shared/constants/fonts";
import { useDeviceLanguageSync } from "@/shared/i18n/use-device-language-sync";
import { colors } from "@/shared/theme/colors";
import { ThemeProvider } from "@/shared/theme/theme-provider";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useDeviceLanguageSync();
  const scheme = useAppColorScheme();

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
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <RoutineMemoryProvider>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors[scheme].background },
            }}
          >
            <Stack.Screen
              name="activity/new"
              options={{ presentation: "fullScreenModal", animation: "slide_from_bottom" }}
            />
          </Stack>
        </RoutineMemoryProvider>
        <StatusBar style="auto" />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
