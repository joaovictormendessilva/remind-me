import { View } from "react-native";

import type { ColorToken } from "@/shared/theme/colors";

import { Icon, type IconName } from "./icon";

type IconTileProps = {
  icon: IconName;
  color?: ColorToken;
  background?: string;
};

export function IconTile({ icon, color = "accent-ink", background = "bg-accent-soft" }: IconTileProps) {
  return (
    <View className={`size-10 items-center justify-center rounded-icon ${background}`}>
      <Icon name={icon} size="md" color={color} />
    </View>
  );
}
