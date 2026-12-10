import type { ActivityFormValues } from "./activity-form-types";
import type { Activity } from "../../model/activities/activity-types";
import type { AppDay } from "../../model/settings/settings-types";

type CopyValuesParams = {
  activity: Activity;
  today: AppDay;
};

export const emptyValues: ActivityFormValues = {
  name: "",
  categoryId: null,
  timingKind: null,
  time: null,
  period: null,
  toleranceMinutes: 15,
  repeatKind: null,
  date: null,
  weekdays: [],
  startOn: null,
  endOn: null,
};

const repeatValuesOf = ({ activity: { repeat }, today }: CopyValuesParams) => {
  if (repeat.kind === "once") return { repeatKind: repeat.kind, date: repeat.date < today ? today : repeat.date, startOn: today };

  return {
    repeatKind: repeat.kind,
    weekdays: repeat.kind === "weekdays" ? repeat.weekdays : [],
    startOn: today,
    endOn: repeat.endOn !== null && repeat.endOn >= today ? repeat.endOn : null,
  };
};

export const copyValuesOf = (params: CopyValuesParams): ActivityFormValues => {
  const { name, categoryId, timing } = params.activity;

  return {
    ...emptyValues,
    name,
    categoryId,
    timingKind: timing.kind,
    ...(timing.kind === "time"
      ? { time: timing.time, toleranceMinutes: timing.toleranceMinutes }
      : { period: timing.period }),
    ...repeatValuesOf(params),
  };
};
