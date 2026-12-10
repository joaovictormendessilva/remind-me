import { View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

import type { Category } from "../model/categories/category-types";

const sizes = {
  sm: { box: "size-10 rounded-icon", icon: "md" },
  md: { box: "size-13 rounded-lg", icon: "lg" },
  lg: { box: "size-19 rounded-xl", icon: "lg" },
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
      className={`items-center justify-center border-2 ${sizes[size].box}`}
      style={{ backgroundColor: tileColor, borderColor }}
    >
      <Icon
        name={category?.icon ?? "tag"}
        size={sizes[size].icon}
        color={category ? `category-${category.color}-tone` : "text-muted"}
      />
    </View>
  );
}
