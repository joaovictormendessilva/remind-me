import type { TFunction } from "i18next";

import type { IconName } from "@/shared/components/icon";

import type { categoryColors } from "./category-constants";

export type CategoryColor = (typeof categoryColors)[number];

export type Category = {
  id: string;
  name: string;
  color: CategoryColor;
  icon: IconName;
};

export type NewCategoryParams = Omit<Category, "id">;

export type RemoveCategoryParams = {
  id: string;
  moveToId: string | null;
};

export type CreateDefaultCategoriesParams = {
  t: TFunction;
};
