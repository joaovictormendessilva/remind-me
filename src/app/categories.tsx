import { router } from "expo-router";

import { CategoryList } from "@/features/routine/components/category-list";
import { SnackbarProvider } from "@/shared/components/snackbar";

export default function CategoriesScreen() {
  return (
    <SnackbarProvider>
      <CategoryList onBack={() => router.back()} />
    </SnackbarProvider>
  );
}
