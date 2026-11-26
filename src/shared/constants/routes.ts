import type { Href } from "expo-router";

export const routes = {
  today: "/",
  calendar: "/calendar",
  dashboard: "/dashboard",
  settings: "/settings",
} as const satisfies Record<string, Href>;
