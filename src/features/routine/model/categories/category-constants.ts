import type { TFunction } from "i18next";

import type { Category } from "./category-types";

export const createDefaultCategories = (t: TFunction): Category[] => [
  { id: "health", name: t("categories.health"), color: "sage", icon: "pill" },
  { id: "studies", name: t("categories.studies"), color: "blue", icon: "book-open" },
  { id: "work", name: t("categories.work"), color: "amber", icon: "briefcase" },
  { id: "home", name: t("categories.home"), color: "peach", icon: "house" },
  { id: "personal", name: t("categories.personal"), color: "lilac", icon: "user" },
];
