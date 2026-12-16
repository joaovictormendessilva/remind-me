import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

type PageHeaderProps = {
  label: string;
  labelIcon: IconName;
  title: string;
  action?: ReactNode;
};

export function PageHeader({ label, labelIcon, title, action }: PageHeaderProps) {
  const { i18n } = useTranslation();

  return (
    <View className="flex-row items-start justify-between gap-3">
      <View className="flex-1 gap-0.5">
        <View className="flex-row items-center gap-1.5">
          <Icon name={labelIcon} size="sm" color="accent" />
          <View className="shrink">
            <Text variant="small-strong" color="accent" numberOfLines={1}>
              {label.toLocaleUpperCase(i18n.language)}
            </Text>
          </View>
        </View>
        <Text variant="display">{title}</Text>
      </View>
      {action}
    </View>
  );
}
