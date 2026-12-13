import { router, useLocalSearchParams } from "expo-router";

import { PermissionPrompt } from "@/features/routine/components/permission-prompt";

export default function NotificationPermissionScreen() {
  const { time } = useLocalSearchParams<{ time?: string }>();

  return <PermissionPrompt time={time} onDone={() => router.back()} />;
}
