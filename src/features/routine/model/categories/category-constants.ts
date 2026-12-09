import type { TFunction } from "i18next";

import type { IconName } from "@/shared/components/icon";

import type { Category } from "./category-types";

export const createDefaultCategories = (t: TFunction): Category[] => [
  { id: "health", name: t("categories.health"), color: "sage", icon: "pill" },
  { id: "studies", name: t("categories.studies"), color: "blue", icon: "book-open" },
  { id: "work", name: t("categories.work"), color: "amber", icon: "briefcase" },
  { id: "home", name: t("categories.home"), color: "peach", icon: "house" },
  { id: "personal", name: t("categories.personal"), color: "lilac", icon: "user" },
];

export const categoryNameMaxLength = 20;

export const categoryColors = [
  "sage",
  "blue",
  "amber",
  "peach",
  "lilac",
  "rose",
  "teal",
  "sky",
  "lime",
  "graphite",
] as const;

export const categoryIcons = [
  "pill",
  "book-open",
  "briefcase",
  "house",
  "user",
  "dumbbell",
  "bike",
  "footprints",
  "droplet",
  "apple",
  "utensils",
  "coffee",
  "moon",
  "bed",
  "sun",
  "heart",
  "brain",
  "smile",
  "users",
  "baby",
  "dog",
  "cat",
  "leaf",
  "flower-2",
  "shopping-cart",
  "wallet",
  "car",
  "plane",
  "music",
  "gamepad-2",
  "palette",
  "phone",
  "laptop",
  "graduation-cap",
  "sparkles",
] as const satisfies readonly IconName[];
