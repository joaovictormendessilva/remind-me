import { z } from "zod";

import type { Translation } from "@/shared/i18n/locales/pt-br";
import type { WeekdayIndex } from "@/shared/utils/date-time";

import type { ActivityFormValues } from "./activity-form-types";

import { defaultReminder, repeatKinds, timingKinds } from "../../model/activities/activity-constants";
import type { ActivityReminder, ActivityRepeat, ActivityTiming, NewActivityParams } from "../../model/activities/activity-types";
import { periods } from "../../model/settings/settings-constants";

export type ActivityFormError = keyof Translation["activityForm"]["errors"];

const nullableText = z.string().nullable();

const valuesSchema = z.object({
  name: z.string(),
  categoryId: nullableText,
  timingKind: z.enum(timingKinds).nullable(),
  time: nullableText,
  period: z.enum(periods).nullable(),
  toleranceMinutes: z.number(),
  remindBeforeMinutes: z.number(),
  repeatKind: z.enum(repeatKinds).nullable(),
  date: nullableText,
  weekdays: z.array(z.custom<WeekdayIndex>((value) => typeof value === "number")),
  startOn: nullableText,
  endOn: nullableText,
});

const findErrors = (values: ActivityFormValues) => {
  const errors: [keyof ActivityFormValues, ActivityFormError][] = [];
  const isRecurring = values.repeatKind === "daily" || values.repeatKind === "weekdays";

  if (!values.name.trim()) errors.push(["name", "nameRequired"]);
  if (!values.categoryId) errors.push(["categoryId", "categoryRequired"]);
  if (!values.timingKind) errors.push(["timingKind", "timingRequired"]);
  if (values.timingKind === "time" && !values.time) errors.push(["time", "timeRequired"]);
  if (values.timingKind === "period" && !values.period) errors.push(["period", "periodRequired"]);
  if (!values.repeatKind) errors.push(["repeatKind", "repeatRequired"]);
  if (values.repeatKind === "once" && !values.date) errors.push(["date", "dateRequired"]);
  if (values.repeatKind === "weekdays" && values.weekdays.length === 0) errors.push(["weekdays", "weekdaysRequired"]);
  if (isRecurring && !values.startOn) errors.push(["startOn", "startRequired"]);
  if (isRecurring && values.startOn && values.endOn && values.endOn < values.startOn) {
    errors.push(["endOn", "endBeforeStart"]);
  }

  return errors;
};

const toTiming = (values: ActivityFormValues): ActivityTiming =>
  values.timingKind === "time"
    ? { kind: "time", time: values.time!, toleranceMinutes: values.toleranceMinutes }
    : { kind: "period", period: values.period! };

const toReminder = (values: ActivityFormValues): ActivityReminder =>
  values.timingKind === "time" ? { minutesBefore: values.remindBeforeMinutes } : defaultReminder;

const toRepeat = (values: ActivityFormValues): ActivityRepeat => {
  if (values.repeatKind === "once") {
    return { kind: "once", date: values.date! };
  }

  if (values.repeatKind === "weekdays") {
    return { kind: "weekdays", weekdays: values.weekdays, startOn: values.startOn!, endOn: values.endOn };
  }

  return { kind: "daily", startOn: values.startOn!, endOn: values.endOn };
};

export const activityFormSchema = valuesSchema
  .superRefine((values, context) => {
    for (const [path, error] of findErrors(values)) {
      context.addIssue({ code: "custom", path: [path], message: error });
    }
  })
  .transform(
    (values): NewActivityParams => ({
      name: values.name.trim(),
      categoryId: values.categoryId!,
      timing: toTiming(values),
      repeat: toRepeat(values),
      reminder: toReminder(values),
    }),
  );
