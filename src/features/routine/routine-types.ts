import type { CalendarDate } from "@/shared/utils/date-time";

/**
 * The day a moment belongs to in the app. It starts at the day end time,
 * not at midnight: with the day ending at 03:00, 00:30 still belongs to the day before.
 */
export type AppDay = CalendarDate;
