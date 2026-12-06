import "@/global.css";
import "@/shared/i18n/i18n";

import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { RoutineMemoryProvider } from "@/features/routine/model/routine-memory-provider";
import { EmptyState } from "@/shared/components/empty-state";
import { fonts } from "@/shared/constants/fonts";
import { useDatabaseReady } from "@/shared/db/use-database-ready";
import { useDeviceLanguageSync } from "@/shared/i18n/use-device-language-sync";
import { queryClient } from "@/shared/query/query-client";
import { colors } from "@/shared/theme/colors";
import { ThemeProvider } from "@/shared/theme/theme-provider";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useDeviceLanguageSync();
  const scheme = useAppColorScheme();
  const { t } = useTranslation();
  const database = useDatabaseReady();

  const [fontsLoaded, fontsError] = useFonts({
    [fonts.regular]: require("@/shared/assets/fonts/manrope/Manrope-Regular.ttf"),
    [fonts.medium]: require("@/shared/assets/fonts/manrope/Manrope-Medium.ttf"),
    [fonts.semibold]: require("@/shared/assets/fonts/manrope/Manrope-SemiBold.ttf"),
    [fonts.bold]: require("@/shared/assets/fonts/manrope/Manrope-Bold.ttf"),
  });

  const fontsDone = fontsLoaded || !!fontsError;
  const databaseDone = database.ready || !!database.error;

  useEffect(() => {
    if (fontsDone && databaseDone) {
      SplashScreen.hideAsync();
    }
  }, [fontsDone, databaseDone]);

  if (!fontsDone || !databaseDone) {
    return null;
  }

  if (database.error) {
    return (
      <ThemeProvider>
        <View className="flex-1 justify-center bg-background">
          <EmptyState icon="circle-alert" title={t("startup.databaseError")} description={database.error.message} />
        </View>
      </ThemeProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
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
    </QueryClientProvider>
  );
}
