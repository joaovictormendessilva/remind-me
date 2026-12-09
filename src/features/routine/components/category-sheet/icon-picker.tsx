import { Pressable, View } from "react-native";

import { Icon, type IconName } from "@/shared/components/icon";
import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

import { categoryIcons } from "../../model/categories/category-constants";
import type { CategoryColor } from "../../model/categories/category-types";

const columns = 7;

const rows = Array.from({ length: Math.ceil(categoryIcons.length / columns) }, (_, row) =>
  categoryIcons.slice(row * columns, (row + 1) * columns),
);

type IconPickerProps = {
  value: IconName;
  color: CategoryColor;
  onChange: (icon: IconName) => void;
};

export function IconPicker({ value, color, onChange }: IconPickerProps) {
  const palette = colors[useAppColorScheme()];

  return (
    <View accessibilityRole="radiogroup" className="gap-1.5">
      {rows.map((row) => (
        <View key={row[0]} className="flex-row gap-1.5">
          {row.map((icon) => {
            const selected = icon === value;

            return (
              <Pressable
                key={icon}
                accessibilityRole="radio"
                accessibilityLabel={icon}
                accessibilityState={{ selected }}
                onPress={() => onChange(icon)}
                className={`h-11 flex-1 items-center justify-center rounded-md border-2 ${selected ? "" : "bg-background active:bg-pressed"}`}
                style={{
                  borderColor: selected ? palette[`category-${color}-tone`] : "transparent",
                  backgroundColor: selected ? palette[`category-${color}-tile`] : undefined,
                }}
              >
                <Icon name={icon} size="md" color={selected ? `category-${color}-tone` : "text-muted"} />
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
