import type { IconName } from "@/shared/components/icon";

import type { CategoryRow } from "./category-schema";
import type { Category, CategoryColor } from "./category-types";

type CategoryRowParams = {
  category: Category;
  sortOrder: number;
  createdAt: string;
};

const toCategory = (row: CategoryRow): Category => ({
  id: row.id,
  name: row.name,
  color: row.color as CategoryColor,
  icon: row.icon as IconName,
});

const toCategoryRow = ({ category, sortOrder, createdAt }: CategoryRowParams): CategoryRow => ({
  ...category,
  sortOrder,
  createdAt,
});

export const categoryAdapter = {
  toCategory,
  toCategoryRow,
};
