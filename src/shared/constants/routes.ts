import type { Href } from "expo-router";

export const routes = {
  today: "/",
  calendar: "/calendar",
  dashboard: "/dashboard",
  organize: "/dashboard/organize",
  settings: "/settings",
  newActivity: "/activity/new",
  activityDetails: "/activity/[id]",
  activityOccurrences: "/activity/[id]/occurrences",
  activityChanges: "/activity/[id]/changes",
  editActivity: "/activity/[id]/edit",
  notificationPermission: "/notification-permission",
  categories: "/settings/categories",
  dayPeriods: "/settings/periods",
  catalog: "/catalog",
  scenarios: "/scenarios",
} as const satisfies Record<string, Href>;
