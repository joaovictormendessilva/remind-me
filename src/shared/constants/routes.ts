import type { Href } from "expo-router";

export const routes = {
  today: "/",
  calendar: "/calendar",
  dashboard: "/dashboard",
  settings: "/settings",
  newActivity: "/activity/new",
  notificationPermission: "/notification-permission",
  categories: "/settings/categories",
  catalog: "/catalog",
  scenarios: "/scenarios",
} as const satisfies Record<string, Href>;
