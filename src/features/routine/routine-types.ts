import type { CalendarDate } from "@/shared/utils/date-time";

// starts at the day end setting, not at midnight
export type AppDay = CalendarDate;

export type Period = "morning" | "afternoon" | "evening";
