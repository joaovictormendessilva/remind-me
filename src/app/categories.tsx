import { router } from "expo-router";

import { CategoryList } from "@/features/routine/components/category-list";

export default function CategoriesScreen() {
  return <CategoryList onBack={() => router.back()} />;
}
