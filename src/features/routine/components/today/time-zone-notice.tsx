import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";

type TimeZoneNoticeProps = {
  onClose: () => void;
};

export function TimeZoneNotice({ onClose }: TimeZoneNoticeProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-row items-center gap-3 rounded-lg bg-surface py-1.5 pl-4 pr-1.5">
      <Icon name="globe" size="sm" color="text-muted" />
      <View className="flex-1 gap-0.5 py-1.5">
        <Text variant="small-strong">{t("today.otherTimeZone")}</Text>
        <Text variant="small" color="text-muted">
          {t("today.localTimeReminders")}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("today.closeNotice")}
        onPress={onClose}
        className="size-11 items-center justify-center rounded-md active:bg-pressed"
      >
        <Icon name="x" size="sm" color="text-muted" />
      </Pressable>
    </View>
  );
}
