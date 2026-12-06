import type { TFunction } from "i18next";

import type { IconName } from "@/shared/components/icon";

export type CategoryColor =
  "rose" | "blue" | "amber" | "sage" | "lilac" | "teal" | "peach" | "sky" | "lime" | "graphite";

export type Category = {
  id: string;
  name: string;
  color: CategoryColor;
  icon: IconName;
};

export type CreateDefaultCategoriesParams = {
  t: TFunction;
};
