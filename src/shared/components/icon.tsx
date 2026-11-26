import { Lucide } from "@react-native-vector-icons/lucide";
import { ComponentProps } from "react";

import { ColorToken, colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

const iconSizes = {
  sm: 16,
  md: 20,
  lg: 24,
} as const;

export type IconName = ComponentProps<typeof Lucide>["name"];

type IconProps = {
  name: IconName;
  size?: keyof typeof iconSizes;
  color?: ColorToken;
};

export function Icon({ name, size = "md", color = "text" }: IconProps) {
  const scheme = useAppColorScheme();

  return <Lucide name={name} size={iconSizes[size]} color={colors[scheme][color]} />;
}
