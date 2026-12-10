import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";

const badges = {
  late: { label: "today.late", icon: "clock-alert", iconColor: "late-ink", textColor: "late-ink" },
  done: { label: "today.doneAt", icon: "check", iconColor: "done-ink", textColor: "text-muted" },
  doneEarly: { label: "today.doneEarlyAt", icon: "check", iconColor: "done-ink", textColor: "text-muted" },
  skipped: { label: "today.skipped", icon: "skip-forward", iconColor: "text-muted", textColor: "text-muted" },
  notDone: { label: "today.notDone", icon: "circle-slash", iconColor: "text-muted", textColor: "text-muted" },
} as const;

export type BadgeStatus = keyof typeof badges;

type StatusBadgeProps = {
  status: BadgeStatus;
  time?: string;
};

export function StatusBadge({ status, time }: StatusBadgeProps) {
  const { t } = useTranslation();
  const { label, icon, iconColor, textColor } = badges[status];

  return (
    <View className="flex-row items-center gap-1">
      <Icon name={icon} size="sm" color={iconColor} />
      <Text variant="small-strong" color={textColor}>
        {t(label, { time: time ?? "" })}
      </Text>
    </View>
  );
}
