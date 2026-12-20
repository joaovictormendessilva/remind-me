import type { ActivityChange, ActivityDays, FactChange } from "./activity-change-types";

import type { Activity, ActivityRepeat } from "../activities/activity-types";

export type FactChangesParams = {
  before: Activity;
  after: Activity;
};

export type RuleAtCreationParams = {
  activity: Activity;
  changes: ActivityChange[];
};

type RecurringRepeat = Exclude<ActivityRepeat, { kind: "once" }>;

const sameValue = (first: unknown, second: unknown) => JSON.stringify(first) === JSON.stringify(second);

const daysOf = (repeat: RecurringRepeat): ActivityDays =>
  repeat.kind === "daily" ? { kind: "daily" } : { kind: "weekdays", weekdays: [...repeat.weekdays].sort((first, second) => first - second) };

const timingChanges = ({ before, after }: FactChangesParams): FactChange[] =>
  sameValue(before.timing, after.timing) ? [] : [{ field: "timing", from: before.timing, to: after.timing }];

const repeatChanges = ({ before: { repeat: from }, after: { repeat: to } }: FactChangesParams): FactChange[] => {
  if (from.kind === "once" || to.kind === "once") {
    return from.kind === "once" && to.kind === "once" && from.date !== to.date ? [{ field: "date", from: from.date, to: to.date }] : [];
  }

  return [
    ...(sameValue(daysOf(from), daysOf(to)) ? [] : [{ field: "days" as const, from: daysOf(from), to: daysOf(to) }]),
    ...(from.startOn === to.startOn ? [] : [{ field: "start" as const, from: from.startOn, to: to.startOn }]),
    ...(from.endOn === to.endOn ? [] : [{ field: "end" as const, from: from.endOn, to: to.endOn }]),
  ];
};

const factChanges = (params: FactChangesParams): FactChange[] => [...timingChanges(params), ...repeatChanges(params)];

const newestFirst = (changes: ActivityChange[]) => [...changes].sort((first, second) => second.changedAt.localeCompare(first.changedAt));

const ruleAtCreation = ({ activity, changes }: RuleAtCreationParams): Activity =>
  newestFirst(changes).reduce((rule, change): Activity => {
    const { repeat } = rule;

    if (change.field === "timing") return { ...rule, timing: change.from };
    if (change.field === "date" && repeat.kind === "once") return { ...rule, repeat: { ...repeat, date: change.from } };
    if (repeat.kind === "once") return rule;
    if (change.field === "days") return { ...rule, repeat: { ...change.from, startOn: repeat.startOn, endOn: repeat.endOn } };
    if (change.field === "start") return { ...rule, repeat: { ...repeat, startOn: change.from } };
    if (change.field === "end") return { ...rule, repeat: { ...repeat, endOn: change.from } };

    return rule;
  }, activity);

export const activityChangeRules = {
  factChanges,
  newestFirst,
  ruleAtCreation,
};
