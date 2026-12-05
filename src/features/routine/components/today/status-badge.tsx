import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";

const badges = {
  late: { label: "today.late", icon: "clock-alert", color: "late-ink", background: "bg-late-soft" },
  notDone: { label: "today.notDone", icon: "circle-slash", color: "text-muted", background: "bg-category-graphite-tile" },
} as const;

type StatusBadgeProps = {
  status: keyof typeof badges;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const { t } = useTranslation();
  const { label, icon, color, background } = badges[status];

  return (
    <View className={`flex-row items-center gap-1 rounded-full px-2.5 py-1 ${background}`}>
      <Icon name={icon} size="sm" color={color} />
      <Text variant="small-strong" color={color}>
        {t(label)}
      </Text>
    </View>
  );
}
