import type { Href } from "expo-router";

export const routes = {
  today: "/",
  calendar: "/calendar",
  dashboard: "/dashboard",
  settings: "/settings",
  newActivity: "/activity/new",
  categories: "/settings/categories",
  catalog: "/catalog",
} as const satisfies Record<string, Href>;
