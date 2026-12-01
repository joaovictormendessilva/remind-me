import { useFormContext, useWatch } from "react-hook-form";
import { View } from "react-native";

import { CategoryTile } from "../categories/category-tile";
import { useRoutineMemory } from "../routine-memory-provider";
import type { ActivityFormValues } from "./activity-form-types";

export function FormHero() {
  const { categories } = useRoutineMemory();
  const { control } = useFormContext<ActivityFormValues>();
  const categoryId = useWatch({ control, name: "categoryId" });
  const category = categories.find((item) => item.id === categoryId);

  return (
    <View className="items-center pb-5 pt-4">
      <CategoryTile category={category} size="lg" />
    </View>
  );
}
