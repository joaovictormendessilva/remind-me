import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

import { categoryColors } from "../../model/categories/category-constants";
import type { CategoryColor } from "../../model/categories/category-types";

type ColorPickerProps = {
  value: CategoryColor;
  onChange: (color: CategoryColor) => void;
};

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const { t } = useTranslation();
  const palette = colors[useAppColorScheme()];

  return (
    <View accessibilityRole="radiogroup" className="flex-row flex-wrap">
      {categoryColors.map((color) => {
        const selected = color === value;
        const tone = palette[`category-${color}-tone`];

        return (
          <Pressable
            key={color}
            accessibilityRole="radio"
            accessibilityLabel={t(`categoryColors.${color}`)}
            accessibilityState={{ selected }}
            onPress={() => onChange(color)}
            className="h-12 w-1/5 items-center justify-center rounded-full active:bg-pressed"
          >
            <View
              className="size-10 items-center justify-center rounded-full border-2"
              style={{ borderColor: selected ? tone : "transparent" }}
            >
              <View className="size-7 rounded-full" style={{ backgroundColor: tone }} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
