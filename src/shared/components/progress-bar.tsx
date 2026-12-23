import { View } from "react-native";

import { colors, type ColorToken } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

type ProgressBarProps = {
  value: number;
  total: number;
  fadedValue?: number;
  color?: ColorToken;
};

export function ProgressBar({ value, total, fadedValue = 0, color = "accent" }: ProgressBarProps) {
  const palette = colors[useAppColorScheme()];
  const widthOf = (part: number) => `${(part / total) * 100}%` as const;

  return (
    <View className="h-2.5 overflow-hidden rounded-full bg-background">
      {fadedValue > value && (
        <View className="absolute inset-y-0 left-0 rounded-full opacity-40" style={{ width: widthOf(fadedValue), backgroundColor: palette[color] }} />
      )}
      <View className="h-full rounded-full" style={{ width: widthOf(value), backgroundColor: palette[color] }} />
    </View>
  );
}
