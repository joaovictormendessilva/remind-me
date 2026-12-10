import { Stack } from "expo-router";

import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

export default function SettingsLayout() {
  const scheme = useAppColorScheme();

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors[scheme].background } }} />;
}
