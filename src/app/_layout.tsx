import "@/global.css";
import "@/shared/i18n/i18n";

import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { NavigationBar } from "expo-navigation-bar";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useTranslation } from "react-i18next";
import { Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { useNotificationSync } from "@/features/routine/model/notifications/use-notification-sync";
import { useLanguageSync } from "@/features/routine/model/settings/use-language-sync";
import { useRoutineStartup } from "@/features/routine/model/use-routine-startup";
import { AnimatedSplash } from "@/shared/components/animated-splash";
import { EmptyState } from "@/shared/components/empty-state";
import { fonts } from "@/shared/constants/fonts";
import { useDatabaseReady } from "@/shared/db/use-database-ready";
import { queryClient } from "@/shared/react-query/query-client";
import { colors } from "@/shared/theme/colors";
import { ThemeProvider } from "@/shared/theme/theme-provider";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";
import { useReloadOnTimeZoneChange } from "@/shared/utils/use-reload-on-time-zone-change";

SplashScreen.preventAutoHideAsync();

if (Platform.OS === "android") {
  SplashScreen.setOptions({ duration: 0 });
}

export default function RootLayout() {
  useReloadOnTimeZoneChange();
  const scheme = useAppColorScheme();
  const { t } = useTranslation();
  const database = useDatabaseReady();
  const startup = useRoutineStartup({ databaseReady: database.ready });
  const startupError = database.error ?? startup.error;
  useLanguageSync({ ready: startup.ready });
  useNotificationSync({ ready: startup.ready });

  const [fontsLoaded, fontsError] = useFonts({
    [fonts.regular]: require("@/shared/assets/fonts/manrope/Manrope-Regular.ttf"),
    [fonts.medium]: require("@/shared/assets/fonts/manrope/Manrope-Medium.ttf"),
    [fonts.semibold]: require("@/shared/assets/fonts/manrope/Manrope-SemiBold.ttf"),
    [fonts.bold]: require("@/shared/assets/fonts/manrope/Manrope-Bold.ttf"),
  });

  const fontsDone = fontsLoaded || !!fontsError;
  const startupDone = startup.ready || !!startupError;
  const appReady = fontsDone && startupDone;
  const splashReady = startup.themeReady || !!startupError;

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider>
          {appReady && startupError && (
            <View className="flex-1 justify-center bg-background">
              <EmptyState icon="circle-alert" title={t("startup.databaseError")} description={startupError.message} />
            </View>
          )}
          {appReady && !startupError && (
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
              <Stack.Screen
                name="activity/[id]/edit"
                options={{ presentation: "fullScreenModal", animation: "slide_from_bottom" }}
              />
              <Stack.Screen
                name="notification-permission"
                options={{ presentation: "fullScreenModal", animation: "slide_from_bottom" }}
              />
            </Stack>
          )}
          {splashReady && <AnimatedSplash appReady={appReady} />}
          <StatusBar style="auto" />
          <NavigationBar style="auto" />
        </ThemeProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
