import { router } from "expo-router";
import { TabList, Tabs, TabSlot, TabTrigger } from "expo-router/ui";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { FloatingFooter } from "@/shared/components/floating-footer";
import { Icon } from "@/shared/components/icon";
import { SnackbarProvider } from "@/shared/components/snackbar";
import { TabButton } from "@/shared/components/tab-button";
import { floatingTabBarHeight } from "@/shared/constants/layout";
import { routes } from "@/shared/constants/routes";

export default function TabsLayout() {
  const { t } = useTranslation();

  return (
    <Tabs style={{ flex: 1 }}>
      <SnackbarProvider bottomSpace={floatingTabBarHeight}>
        <TabSlot />
      </SnackbarProvider>

      <TabList style={{ display: "none" }}>
        <TabTrigger name="index" href={routes.today} />
        <TabTrigger name="calendar" href={routes.calendar} />
        <TabTrigger name="dashboard" href={routes.dashboard} />
        <TabTrigger name="settings" href={routes.settings} />
      </TabList>

      <FloatingFooter className="px-3">
        <View className="flex-row items-center rounded-xl bg-surface p-2 shadow-card dark:shadow-none">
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
              className="size-13 items-center justify-center rounded-full bg-accent active:bg-accent-ink"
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
      </FloatingFooter>
    </Tabs>
  );
}
