import type { IconName } from "@/shared/components/icon";

import type { CategoryRow } from "./category-schema";
import type { Category, CategoryColor } from "./category-types";

const toCategory = (row: CategoryRow): Category => ({
  id: row.id,
  name: row.name,
  color: row.color as CategoryColor,
  icon: row.icon as IconName,
});

export const categoryAdapter = {
  toCategory,
};
