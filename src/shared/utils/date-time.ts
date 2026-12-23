/** A calendar day as `YYYY-MM-DD`, with no time and no timezone. */
export type CalendarDate = string;

/** A wall-clock time as `HH:mm`, 24 hour. */
export type ClockTime = string;

export type YearMonth = {
  year: number;
  /** 1 to 12. */
  month: number;
};

/** 0 is Sunday, 6 is Saturday, like `Date.getDay()`. */
export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type CalendarDateParams = YearMonth & { day: number };

export type AddMonthsParams = { month: YearMonth; amount: number };

export type ClockTimeParams = { hours: number; minutes: number };

export type FormatTimeParams = { time: ClockTime; language: string; uses24HourClock: boolean };

export const padTwoDigits = (value: number) => String(value).padStart(2, "0");

export const toCalendarDate = ({ year, month, day }: CalendarDateParams): CalendarDate =>
  `${year}-${padTwoDigits(month)}-${padTwoDigits(day)}`;

export const parseCalendarDate = (date: CalendarDate) => {
  const [year, month, day] = date.split("-").map(Number);

  return { year, month, day };
};

export const yearMonthOf = (date: CalendarDate): YearMonth => {
  const { year, month } = parseCalendarDate(date);

  return { year, month };
};

export const isSameYearMonth = (a: YearMonth, b: YearMonth) => a.year === b.year && a.month === b.month;

export const addMonths = ({ month, amount }: AddMonthsParams): YearMonth => {
  const index = month.year * 12 + (month.month - 1) + amount;

  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
};

export const daysInMonth = ({ year, month }: YearMonth) => new Date(year, month, 0).getDate();

/** Local midnight of the day, for `Intl` formatting and weekday math. */
export const toLocalDate = (date: CalendarDate) => {
  const { year, month, day } = parseCalendarDate(date);

  return new Date(year, month - 1, day);
};

export const weekdayOf = (date: CalendarDate) => toLocalDate(date).getDay() as WeekdayIndex;

export const calendarDateOf = (moment: Date): CalendarDate =>
  toCalendarDate({ year: moment.getFullYear(), month: moment.getMonth() + 1, day: moment.getDate() });

export const todayCalendarDate = (): CalendarDate => calendarDateOf(new Date());

export const addDays = (date: CalendarDate, amount: number): CalendarDate => {
  const { year, month, day } = parseCalendarDate(date);

  return calendarDateOf(new Date(year, month - 1, day + amount));
};

export const toClockTime = ({ hours, minutes }: ClockTimeParams): ClockTime => `${padTwoDigits(hours)}:${padTwoDigits(minutes)}`;

export const clockTimeOf = (moment: Date): ClockTime => toClockTime({ hours: moment.getHours(), minutes: moment.getMinutes() });

export const parseClockTime = (time: ClockTime) => {
  const [hours, minutes] = time.split(":").map(Number);

  return { hours, minutes };
};

export const toMinutes = (time: ClockTime) => {
  const { hours, minutes } = parseClockTime(time);

  return hours * 60 + minutes;
};

export const formatTime = ({ time, language, uses24HourClock }: FormatTimeParams) => {
  const { hours, minutes } = parseClockTime(time);
  const moment = new Date();
  moment.setHours(hours, minutes, 0, 0);

  return new Intl.DateTimeFormat(language, { hour: "numeric", minute: "2-digit", hour12: !uses24HourClock }).format(moment);
};

export const daysPerWeek = 7;

export const minutesPerDay = 24 * 60;

export const minutesToClockTime = (total: number): ClockTime =>
  toClockTime({ hours: Math.floor(total / 60) % 24, minutes: total % 60 });

export type ClockTimeBeforeParams = { time: ClockTime; minutes: number };

export const clockTimeBefore = ({ time, minutes }: ClockTimeBeforeParams): ClockTime => {
  const total = (((toMinutes(time) - minutes) % minutesPerDay) + minutesPerDay) % minutesPerDay;

  return minutesToClockTime(total);
};

const sundayNovember1st2026 = { year: 2026, month: 11, day: 1 } as const satisfies CalendarDateParams;

export const anyDateOnWeekday = (weekday: WeekdayIndex) =>
  toLocalDate(toCalendarDate({ ...sundayNovember1st2026, day: sundayNovember1st2026.day + weekday }));

export const weekOf = (date: CalendarDate, firstWeekday: WeekdayIndex) => {
  const weekStart = addDays(date, -((weekdayOf(date) - firstWeekday + daysPerWeek) % daysPerWeek));

  return Array.from({ length: daysPerWeek }, (_, offset) => addDays(weekStart, offset));
};

export type MonthWeeksParams = {
  month: YearMonth;
  firstWeekday: WeekdayIndex;
  minWeeks?: number;
};

export const monthWeeks = ({ month, firstWeekday, minWeeks = 0 }: MonthWeeksParams) => {
  const emptyDaysBefore = (weekdayOf(toCalendarDate({ ...month, day: 1 })) - firstWeekday + daysPerWeek) % daysPerWeek;
  const totalDays = daysInMonth(month);
  const weekCount = Math.max(minWeeks, Math.ceil((emptyDaysBefore + totalDays) / daysPerWeek));

  return Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: daysPerWeek }, (_, weekday) => {
      const day = week * daysPerWeek + weekday - emptyDaysBefore + 1;

      return day >= 1 && day <= totalDays ? toCalendarDate({ ...month, day }) : null;
    }),
  );
};

export const weekdaysStartingOn = (firstWeekday: WeekdayIndex) =>
  Array.from({ length: daysPerWeek }, (_, offset) => ((firstWeekday + offset) % daysPerWeek) as WeekdayIndex);

export type OffsetParams = {
  moment: Date;
  timeZone: string;
};

export type WallClockParams = {
  moment: Date;
  timeZone?: string | null;
};

export type WallClock = {
  date: CalendarDate;
  time: ClockTime;
};

const minuteMs = 60_000;

const datePartsIn = ({ moment, timeZone }: OffsetParams) => {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(moment);

  return Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
};

export const wallClockOf = ({ moment, timeZone }: WallClockParams): WallClock => {
  if (!timeZone) return { date: calendarDateOf(moment), time: clockTimeOf(moment) };

  const { year, month, day, hour, minute } = datePartsIn({ moment, timeZone });

  return { date: toCalendarDate({ year, month, day }), time: toClockTime({ hours: hour, minutes: minute }) };
};

const offsetIn = (params: OffsetParams) => {
  const { moment } = params;
  const value = datePartsIn(params);
  const wallClock = Date.UTC(value.year, value.month - 1, value.day, value.hour, value.minute);
  const minuteStart = Math.floor(moment.getTime() / minuteMs) * minuteMs;

  return (wallClock - minuteStart) / minuteMs;
};

export const isOffsetOutdated = (params: OffsetParams) => offsetIn(params) !== -params.moment.getTimezoneOffset();
