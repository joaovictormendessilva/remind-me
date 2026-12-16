import { View } from "react-native";

import { Icon, type IconName } from "./icon";

type IconTileProps = {
  icon: IconName;
};

export function IconTile({ icon }: IconTileProps) {
  return (
    <View className="size-10 items-center justify-center rounded-icon bg-accent-soft">
      <Icon name={icon} size="md" color="accent-ink" />
    </View>
  );
}
