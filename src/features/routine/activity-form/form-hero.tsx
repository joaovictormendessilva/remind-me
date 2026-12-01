import { useFormContext, useWatch } from "react-hook-form";
import { View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

import { useRoutineMemory } from "../routine-memory-provider";
import type { ActivityFormValues } from "./activity-form-types";

export function FormHero() {
  const scheme = useAppColorScheme();
  const { categories } = useRoutineMemory();
  const { control } = useFormContext<ActivityFormValues>();
  const categoryId = useWatch({ control, name: "categoryId" });
  const category = categories.find((item) => item.id === categoryId);
  const tileColor = category ? colors[scheme][`category-${category.color}-tile`] : colors[scheme].surface;

  return (
    <View className="items-center pb-5 pt-4">
      <View className="size-19 items-center justify-center rounded-xl" style={{ backgroundColor: tileColor }}>
        <Icon
          name={category?.icon ?? "tag"}
          size="lg"
          color={category ? `category-${category.color}-tone` : "text-muted"}
        />
      </View>
    </View>
  );
}
