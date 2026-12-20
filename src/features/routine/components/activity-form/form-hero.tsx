import { useFormContext, useWatch } from "react-hook-form";
import { View } from "react-native";

import type { ActivityFormValues } from "./activity-form-types";

import { useCategories } from "../../model/categories/use-categories";
import { CategoryTile } from "../category-tile";

export function FormHero() {
  const { data: categories = [] } = useCategories();
  const { control } = useFormContext<ActivityFormValues>();
  const categoryId = useWatch({ control, name: "categoryId" });
  const category = categories.find((item) => item.id === categoryId);

  return (
    <View className="items-center pb-5 pt-4">
      <CategoryTile category={category} size="lg" />
    </View>
  );
}
