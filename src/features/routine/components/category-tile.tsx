import { View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

import type { Category } from "../model/categories/category-types";

const sizes = {
  md: "size-13 rounded-lg",
  lg: "size-19 rounded-xl",
} as const;

type CategoryTileProps = {
  category?: Category;
  size?: keyof typeof sizes;
  selected?: boolean;
};

export function CategoryTile({ category, size = "md", selected = false }: CategoryTileProps) {
  const palette = colors[useAppColorScheme()];
  const tileColor = category ? palette[`category-${category.color}-tile`] : palette.surface;
  const borderColor = category && selected ? palette[`category-${category.color}-tone`] : "transparent";

  return (
    <View
      className={`items-center justify-center border-2 ${sizes[size]}`}
      style={{ backgroundColor: tileColor, borderColor }}
    >
      <Icon
        name={category?.icon ?? "tag"}
        size="lg"
        color={category ? `category-${category.color}-tone` : "text-muted"}
      />
    </View>
  );
}
