import type { Href } from "expo-router";

export const routes = {
  today: "/",
  calendar: "/calendar",
  dashboard: "/dashboard",
  settings: "/settings",
  newActivity: "/activity/new",
  activityDetails: "/activity/[id]",
  activityOccurrences: "/activity/[id]/occurrences",
  activityChanges: "/activity/[id]/changes",
  notificationPermission: "/notification-permission",
  categories: "/settings/categories",
  catalog: "/catalog",
  scenarios: "/scenarios",
} as const satisfies Record<string, Href>;
