import { router } from "expo-router";
import { TabList, Tabs, TabSlot, TabTrigger } from "expo-router/ui";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/shared/components/icon";
import { SnackbarProvider } from "@/shared/components/snackbar";
import { TabButton } from "@/shared/components/tab-button";
import { routes } from "@/shared/constants/routes";

export default function TabsLayout() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Tabs style={{ flex: 1 }}>
      <SnackbarProvider>
        <TabSlot />
      </SnackbarProvider>

      <TabList style={{ display: "none" }}>
        <TabTrigger name="index" href={routes.today} />
        <TabTrigger name="calendar" href={routes.calendar} />
        <TabTrigger name="dashboard" href={routes.dashboard} />
        <TabTrigger name="settings" href={routes.settings} />
      </TabList>

      <View className="bg-surface" style={{ paddingBottom: insets.bottom }}>
        <View className="flex-row items-center px-3 py-2">
          <TabTrigger name="index" asChild>
            <TabButton label={t("tabs.today")} icon="house" />
          </TabTrigger>
          <TabTrigger name="calendar" asChild>
            <TabButton label={t("tabs.calendar")} icon="calendar" />
          </TabTrigger>
          <View className="flex-1 items-center">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("tabs.add")}
              onPress={() => router.push(routes.newActivity)}
              className="size-14 items-center justify-center rounded-lg bg-accent active:opacity-70"
            >
              <Icon name="plus" size="lg" color="on-accent" />
            </Pressable>
          </View>
          <TabTrigger name="dashboard" asChild>
            <TabButton label={t("tabs.dashboard")} icon="chart-column" />
          </TabTrigger>
          <TabTrigger name="settings" asChild>
            <TabButton label={t("tabs.settings")} icon="settings-2" />
          </TabTrigger>
        </View>
      </View>
    </Tabs>
  );
}
