import { Stack } from "expo-router";

import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

export function TabStack() {
  const scheme = useAppColorScheme();

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors[scheme].background } }} />;
}
