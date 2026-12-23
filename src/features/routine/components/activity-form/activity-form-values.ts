import type { ActivityFormValues } from "./activity-form-types";

import type { Activity } from "../../model/activities/activity-types";
import type { AppDay } from "../../model/settings/settings-types";

type CopyValuesParams = {
  activity: Activity;
  today: AppDay;
};

type NewValuesParams = Pick<CopyValuesParams, "today">;

type EditValuesParams = Pick<CopyValuesParams, "activity">;

export const emptyValues: ActivityFormValues = {
  name: "",
  categoryId: null,
  timingKind: null,
  time: null,
  period: null,
  toleranceMinutes: 15,
  remindBeforeMinutes: 0,
  repeatKind: null,
  date: null,
  weekdays: [],
  startOn: null,
  endOn: null,
};

export const newValuesOf = ({ today }: NewValuesParams): ActivityFormValues => ({ ...emptyValues, date: today, startOn: today });

const repeatValuesOf = ({ activity: { repeat }, today }: CopyValuesParams) => {
  if (repeat.kind === "once") return { repeatKind: repeat.kind, date: repeat.date < today ? today : repeat.date, startOn: today };

  return {
    repeatKind: repeat.kind,
    weekdays: repeat.kind === "weekdays" ? repeat.weekdays : [],
    startOn: today,
    endOn: repeat.endOn !== null && repeat.endOn >= today ? repeat.endOn : null,
  };
};

const sameValuesOf = ({ activity: { name, categoryId, timing, reminder } }: EditValuesParams) => ({
  ...emptyValues,
  name,
  categoryId,
  timingKind: timing.kind,
  ...(timing.kind === "time"
    ? { time: timing.time, toleranceMinutes: timing.toleranceMinutes, remindBeforeMinutes: reminder.minutesBefore }
    : { period: timing.period }),
});

export const copyValuesOf = (params: CopyValuesParams): ActivityFormValues => ({
  ...sameValuesOf(params),
  ...repeatValuesOf(params),
});

export const editValuesOf = (params: EditValuesParams): ActivityFormValues => {
  const { repeat } = params.activity;

  if (repeat.kind === "once") return { ...sameValuesOf(params), repeatKind: repeat.kind, date: repeat.date };

  return {
    ...sameValuesOf(params),
    repeatKind: repeat.kind,
    weekdays: repeat.kind === "weekdays" ? repeat.weekdays : [],
    startOn: repeat.startOn,
    endOn: repeat.endOn,
  };
};
