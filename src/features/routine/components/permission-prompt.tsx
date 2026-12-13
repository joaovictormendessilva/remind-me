import { useTranslation } from "react-i18next";
import { Platform, View } from "react-native";

import { Button } from "@/shared/components/button";
import { EmptyState } from "@/shared/components/empty-state";
import { Screen } from "@/shared/components/screen";
import { Text } from "@/shared/components/text";
import type { ClockTime } from "@/shared/utils/date-time";
import { useFormatTime } from "@/shared/utils/use-format-time";

import { useAskNotificationPermission } from "../model/notifications/use-ask-notification-permission";

type PermissionPromptProps = {
  time?: ClockTime;
  onDone: () => void;
};

export function PermissionPrompt({ time, onDone }: PermissionPromptProps) {
  const { t } = useTranslation();
  const formatTime = useFormatTime();
  const askPermission = useAskNotificationPermission();
  const description = time ? t("permission.timeDescription", { time: formatTime(time) }) : t("permission.description");

  return (
    <Screen scroll={false}>
      <View className="flex-1 justify-center gap-2">
        <EmptyState icon="bell" title={t("permission.title")} description={description} />
        {Platform.OS === "android" && (
          <Text variant="small" color="text-muted" align="center">
            {t("permission.exactAlarm")}
          </Text>
        )}
      </View>
      <View className="gap-2">
        <Button
          label={t("permission.allow")}
          size="lg"
          disabled={askPermission.isPending}
          onPress={() => askPermission.mutate(undefined, { onSettled: onDone })}
        />
        <Button label={t("permission.later")} variant="plain" onPress={onDone} />
      </View>
    </Screen>
  );
}
