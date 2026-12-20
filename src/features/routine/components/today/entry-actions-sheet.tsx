import { router } from "expo-router";
import { Ref, useImperativeHandle, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Divider } from "@/shared/components/divider";
import type { IconName } from "@/shared/components/icon";
import { ListRow } from "@/shared/components/list-row";
import { Sheet, SheetHandle } from "@/shared/components/sheet";
import { useSnackbar } from "@/shared/components/snackbar";
import { Text } from "@/shared/components/text";
import { routes } from "@/shared/constants/routes";
import { clockTimeOf, type ClockTime } from "@/shared/utils/date-time";
import { useFormatDay } from "@/shared/utils/use-format-day";
import { useFormatTime } from "@/shared/utils/use-format-time";
import { useNow } from "@/shared/utils/use-now";

import { dayTextContext } from "./day-text-context";
import { DoneTimeStep } from "./done-time-step";
import { EditPeriodStep } from "./edit-period-step";
import { EditTimeStep } from "./edit-time-step";
import { PostponeStep } from "./postpone-step";
import { RemoveActivityStep } from "./remove-activity-step";
import { RescheduleDayStep } from "./reschedule-day-step";
import { RescheduleTimeStep } from "./reschedule-time-step";
import { TimeChip } from "./time-chip";

import { activityRules } from "../../model/activities/activity-rules";
import { useEndActivity } from "../../model/activities/use-end-activity";
import { useRemoveActivity } from "../../model/activities/use-remove-activity";
import { useUndoEndActivity } from "../../model/activities/use-undo-end-activity";
import type { Category } from "../../model/categories/category-types";
import type { NewTiming } from "../../model/occurrences/occurrence-actions";
import { occurrenceRules } from "../../model/occurrences/occurrence-rules";
import type { Occurrence } from "../../model/occurrences/occurrence-types";
import { useBackToNotDone } from "../../model/occurrences/use-back-to-not-done";
import { useBackToPending } from "../../model/occurrences/use-back-to-pending";
import { useConfirmOccurrence } from "../../model/occurrences/use-confirm-occurrence";
import { useCorrectPastDay } from "../../model/occurrences/use-correct-past-day";
import { useDoneEarly } from "../../model/occurrences/use-done-early";
import { useEditOccurrence } from "../../model/occurrences/use-edit-occurrence";
import { usePostponeOccurrence } from "../../model/occurrences/use-postpone-occurrence";
import { useRescheduleOccurrence } from "../../model/occurrences/use-reschedule-occurrence";
import { useSkipOccurrence } from "../../model/occurrences/use-skip-occurrence";
import { useUndoEdit } from "../../model/occurrences/use-undo-edit";
import { useUndoPostpone } from "../../model/occurrences/use-undo-postpone";
import { useUndoReschedule } from "../../model/occurrences/use-undo-reschedule";
import { scheduleRules, type DayEntry } from "../../model/schedule/schedule-rules";
import { defaultSettings } from "../../model/settings/settings-constants";
import type { AppDay } from "../../model/settings/settings-types";
import { useSettings } from "../../model/settings/use-settings";
import { EntryMeta } from "../entry-meta";

export type OpenEntryParams = {
  entry: DayEntry;
  category?: Category;
};

export type EntryActionsHandle = {
  open: (params: OpenEntryParams) => void;
};

type SheetStep = "actions" | "doneTime" | "postpone" | "editTiming" | "rescheduleDay" | "rescheduleTime" | "removeActivity";

type EntryParams = {
  entry: DayEntry;
};

type MarkDoneParams = EntryParams & {
  doneTime?: ClockTime;
};

type FixPastDayParams = EntryParams & {
  doneTime: ClockTime | null;
};

type PostponeParams = EntryParams & {
  minutes: number;
  message: string;
};

type EditTimingParams = EntryParams & {
  timing: NewTiming;
  message: string;
};

type RescheduleParams = EntryParams & {
  toDay: AppDay;
  timing: NewTiming;
};

type UndoParams = {
  occurrence: Occurrence;
};

type WithUndoParams<T> = {
  message: string;
  icon: IconName;
  onUndo: (saved: T) => void;
};

type EntryActionsSheetProps = {
  ref?: Ref<EntryActionsHandle>;
  day: AppDay;
  today: AppDay;
  onGoToDay: (day: AppDay) => void;
};

export function EntryActionsSheet({ ref, day, today, onGoToDay }: EntryActionsSheetProps) {
  const { t } = useTranslation();
  const formatTime = useFormatTime();
  const formatDay = useFormatDay();
  const now = useNow();
  const snackbar = useSnackbar();
  const confirmOccurrence = useConfirmOccurrence();
  const doneEarlyOccurrence = useDoneEarly();
  const backToPending = useBackToPending();
  const backToNotDone = useBackToNotDone();
  const correctPastDay = useCorrectPastDay();
  const skipOccurrence = useSkipOccurrence();
  const postponeOccurrence = usePostponeOccurrence();
  const undoPostpone = useUndoPostpone();
  const editOccurrence = useEditOccurrence();
  const undoEdit = useUndoEdit();
  const rescheduleOccurrence = useRescheduleOccurrence();
  const undoReschedule = useUndoReschedule();
  const endActivity = useEndActivity();
  const undoEndActivity = useUndoEndActivity();
  const removeActivity = useRemoveActivity();
  const { data: settings = defaultSettings } = useSettings();
  const sheet = useRef<SheetHandle>(null);
  const [opened, setOpened] = useState<OpenEntryParams | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [step, setStep] = useState<SheetStep>("actions");
  const [toDay, setToDay] = useState<AppDay | null>(null);
  const [isTaken, setIsTaken] = useState(false);
  const isToday = day === today;
  const isPast = day < today;
  const context = dayTextContext(isToday);
  const dayName = formatDay(day);

  useImperativeHandle(ref, () => ({
    open: (params) => {
      snackbar.hide();
      setOpened(params);
      setIsClosing(false);
      setStep("actions");
      setToDay(null);
      setIsTaken(false);
      sheet.current?.open();
    },
  }));

  const closeSheet = () => {
    setIsClosing(true);
    sheet.current?.close();
  };

  const showSaveError = () => snackbar.show({ message: t("today.saveError"), icon: "circle-alert" });

  const undo = ({ occurrence }: UndoParams) =>
    backToPending.mutate({ occurrence, now: new Date() }, { onError: showSaveError });

  const withUndo = <T,>({ message, icon, onUndo }: WithUndoParams<T>) => ({
    onSuccess: (saved: T) =>
      snackbar.show({ message, icon, action: { label: t("today.undo"), onPress: () => onUndo(saved) } }),
    onError: showSaveError,
  });

  const fixPastDay = ({ entry, doneTime }: FixPastDayParams) => {
    const { occurrence, activity } = entry;

    if (!occurrence) return;

    const correction = doneTime ? { result: "done" as const, doneTime } : { result: "skipped" as const };
    closeSheet();
    correctPastDay.mutate(
      { occurrence, now: new Date(), ...correction },
      withUndo({
        message: doneTime
          ? t("today.doneMessage", { name: activity.name, time: formatTime(doneTime) })
          : t("today.skipMessage", { name: activity.name, day: dayName, context }),
        icon: doneTime ? "check" : "skip-forward",
        onUndo: (saved) => backToNotDone.mutate({ occurrence: saved, now: new Date() }, { onError: showSaveError }),
      }),
    );
  };

  const markDone = ({ entry, doneTime }: MarkDoneParams) => {
    if (isPast) return fixPastDay({ entry, doneTime: doneTime ?? null });

    const tappedAt = new Date();
    const time = formatTime(doneTime ?? clockTimeOf(tappedAt));
    closeSheet();
    confirmOccurrence.mutate(
      { activity: entry.activity, occurrence: entry.occurrence, day, now: tappedAt, doneTime },
      withUndo({
        message: t("today.doneMessage", { name: entry.activity.name, time }),
        icon: "check",
        onUndo: (saved) => undo({ occurrence: saved }),
      }),
    );
  };

  const markDoneEarly = ({ entry }: EntryParams) => {
    closeSheet();
    doneEarlyOccurrence.mutate(
      { activity: entry.activity, occurrence: entry.occurrence, day, now: new Date() },
      withUndo({
        message: t("today.doneEarlyMessage", { name: entry.activity.name, day: dayName }),
        icon: "check",
        onUndo: (saved) => undo({ occurrence: saved }),
      }),
    );
  };

  const skipDay = ({ entry }: EntryParams) => {
    if (isPast) return fixPastDay({ entry, doneTime: null });

    closeSheet();
    skipOccurrence.mutate(
      { activity: entry.activity, occurrence: entry.occurrence, day, now: new Date() },
      withUndo({
        message: t("today.skipMessage", { name: entry.activity.name, day: dayName, context }),
        icon: "skip-forward",
        onUndo: (saved) => undo({ occurrence: saved }),
      }),
    );
  };

  const postpone = ({ entry, minutes, message }: PostponeParams) => {
    const previous = occurrenceRules.postponeFieldsOf({ entry });
    closeSheet();
    postponeOccurrence.mutate(
      { activity: entry.activity, occurrence: entry.occurrence, day, now: new Date(), minutes },
      withUndo({
        message,
        icon: "alarm-clock",
        onUndo: (saved) =>
          undoPostpone.mutate({ occurrence: saved, previous, now: new Date() }, { onError: showSaveError }),
      }),
    );
  };

  const editTiming = ({ entry, timing, message }: EditTimingParams) => {
    const previous = occurrenceRules.editFieldsOf({ entry });
    closeSheet();
    editOccurrence.mutate(
      { activity: entry.activity, occurrence: entry.occurrence, day, now: new Date(), timing },
      withUndo({
        message,
        icon: "clock",
        onUndo: (saved) => undoEdit.mutate({ occurrence: saved, previous, now: new Date() }, { onError: showSaveError }),
      }),
    );
  };

  const reschedule = ({ entry, toDay: chosenDay, timing }: RescheduleParams) => {
    setIsTaken(false);
    rescheduleOccurrence.mutate(
      { activity: entry.activity, occurrence: entry.occurrence, day, now: new Date(), toDay: chosenDay, timing },
      {
        onSuccess: (saved) => {
          closeSheet();
          snackbar.show({
            message: t("today.rescheduleMessage", { name: entry.activity.name, day: formatDay(chosenDay) }),
            icon: "calendar-sync",
            action: {
              label: t("today.undo"),
              onPress: () => undoReschedule.mutate({ ...saved, now: new Date() }, { onError: showSaveError }),
            },
          });
        },
        onError: (error) => {
          if (error.message === "sameTimeTaken") {
            setIsTaken(true);
            return;
          }
          closeSheet();
          showSaveError();
        },
      },
    );
  };

  const showDetails = ({ entry }: EntryParams) => {
    closeSheet();
    router.push({ pathname: routes.activityDetails, params: { id: entry.activity.id } });
  };

  const editActivity = ({ entry }: EntryParams) => {
    closeSheet();
    router.push({ pathname: routes.editActivity, params: { id: entry.activity.id } });
  };

  const duplicate = ({ entry }: EntryParams) => {
    closeSheet();
    router.push({ pathname: routes.newActivity, params: { copyOf: entry.activity.id } });
  };

  const end = ({ entry }: EntryParams) => {
    closeSheet();
    endActivity.mutate(
      { activity: entry.activity, now: new Date() },
      withUndo({
        message: t("activityActions.endMessage", { name: entry.activity.name }),
        icon: "circle-stop",
        onUndo: (ended) => undoEndActivity.mutate(ended, { onError: showSaveError }),
      }),
    );
  };

  const remove = ({ entry }: EntryParams) => {
    closeSheet();
    removeActivity.mutate(
      { activity: entry.activity, now: new Date() },
      {
        onSuccess: () => snackbar.show({ message: t("activityActions.removedMessage", { name: entry.activity.name }), icon: "trash-2" }),
        onError: showSaveError,
      },
    );
  };

  const goToMoved = (moved: Occurrence) => {
    closeSheet();
    onGoToDay(moved.day);
  };

  const undoMove = ({ entry, moved }: EntryParams & { moved: Occurrence }) => {
    if (!entry.occurrence) return;
    closeSheet();
    undoReschedule.mutate(
      { origin: entry.occurrence, moved, now: new Date() },
      {
        onSuccess: () => snackbar.show({ message: t("today.moveUndoneMessage", { name: entry.activity.name, day: dayName }), icon: "undo-2" }),
        onError: showSaveError,
      },
    );
  };

  const undoFromSheet = ({ occurrence }: UndoParams) => {
    closeSheet();
    undo({ occurrence });
  };

  if (!opened) return <Sheet ref={sheet} />;

  const { entry, category } = opened;
  const actions = occurrenceRules.actionsFor({ entry, day, today });
  const activityActions = activityRules.actionsFor({
    activity: entry.activity,
    occurrences: entry.occurrence ? [entry.occurrence] : [],
    now,
    dayEnd: settings.dayEnd,
    periodStarts: settings.periodStarts,
  });
  const { occurrence, timing, moved } = entry;
  const name = entry.activity.name;
  const nextPeriod = timing.kind === "period" ? occurrenceRules.nextPeriodOf(timing.period) : null;
  const nextPeriodName = nextPeriod ? t(`periodNames.${nextPeriod}`) : null;

  return (
    <Sheet ref={sheet}>
      <View className="flex-row items-center gap-3">
        <TimeChip timing={entry.timing} />
        <View className="flex-1 gap-1">
          <Text variant="title">{entry.activity.name}</Text>
          <EntryMeta entry={entry} category={category} />
        </View>
      </View>
      <Divider tight />
      {step === "doneTime" && (
        <DoneTimeStep
          entry={entry}
          day={day}
          disabled={isClosing}
          onBack={() => setStep("actions")}
          onConfirm={(time) => markDone({ entry, doneTime: time })}
        />
      )}
      {step === "postpone" && timing.kind === "time" && (
        <PostponeStep
          time={timing.time}
          day={day}
          disabled={isClosing}
          onBack={() => setStep("actions")}
          onPostpone={({ minutes, time }) =>
            postpone({ entry, minutes, message: t("today.postponeMessage", { name, time: formatTime(time) }) })
          }
        />
      )}
      {step === "editTiming" && timing.kind === "time" && (
        <EditTimeStep
          activity={entry.activity}
          time={timing.time}
          isToday={isToday}
          disabled={isClosing}
          onBack={() => setStep("actions")}
          onSave={(time) =>
            editTiming({
              entry,
              timing: { kind: "time", time },
              message: t("today.editTimeMessage", { name, time: formatTime(time), day: dayName, context }),
            })
          }
        />
      )}
      {step === "editTiming" && timing.kind === "period" && (
        <EditPeriodStep
          period={timing.period}
          isToday={isToday}
          disabled={isClosing}
          onBack={() => setStep("actions")}
          onSave={(period) =>
            editTiming({
              entry,
              timing: { kind: "period", period },
              message: t("today.editPeriodMessage", { name, period: t(`periodNames.${period}`), day: dayName, context }),
            })
          }
        />
      )}
      {step === "rescheduleDay" && (
        <RescheduleDayStep
          day={day}
          today={today}
          lastDay={scheduleRules.lastDayOf(entry.activity)}
          onBack={() => setStep("actions")}
          onChoose={(chosenDay) => {
            setToDay(chosenDay);
            setIsTaken(false);
            setStep("rescheduleTime");
          }}
        />
      )}
      {step === "rescheduleTime" && toDay && (
        <RescheduleTimeStep
          entry={entry}
          toDay={toDay}
          isTaken={isTaken}
          isToday={isToday}
          disabled={isClosing || rescheduleOccurrence.isPending}
          onBack={() => setStep("rescheduleDay")}
          onTimeChange={() => setIsTaken(false)}
          onMove={(newTiming) => reschedule({ entry, toDay, timing: newTiming })}
          onSkipInstead={() => skipDay({ entry })}
        />
      )}
      {step === "removeActivity" && (
        <RemoveActivityStep
          activity={entry.activity}
          disabled={isClosing}
          onBack={() => setStep("actions")}
          onRemove={() => remove({ entry })}
        />
      )}
      {step === "actions" && (
        <View>
          {actions.includes("doneNow") && (
            <ListRow
              icon="check"
              title={t("today.doneNow")}
              description={t("today.doneNowHint", { time: formatTime(clockTimeOf(now)) })}
              hasChevron={false}
              disabled={isClosing}
              onPress={() => markDone({ entry })}
            />
          )}
          {actions.includes("doneOnTime") && timing.kind === "time" && (
            <ListRow
              icon="check"
              title={t("today.doneOnTime")}
              description={t("today.doneNowHint", { time: formatTime(timing.time) })}
              hasChevron={false}
              disabled={isClosing}
              onPress={() => markDone({ entry, doneTime: timing.time })}
            />
          )}
          {actions.includes("doneAtTime") && (
            <ListRow
              icon="history"
              title={t("today.doneAtTime")}
              description={t("today.doneAtTimeHint")}
              disabled={isClosing}
              onPress={() => setStep("doneTime")}
            />
          )}
          {actions.includes("doneEarly") && (
            <ListRow
              icon="check"
              title={t("today.doneEarly")}
              description={t("today.doneEarlyHint", { time: formatTime(clockTimeOf(now)) })}
              hasChevron={false}
              disabled={isClosing}
              onPress={() => markDoneEarly({ entry })}
            />
          )}
          {actions.includes("postpone") && timing.kind === "time" && (
            <ListRow
              icon="alarm-clock"
              title={t("today.postpone")}
              description={t("today.postponeHint")}
              disabled={isClosing}
              onPress={() => setStep("postpone")}
            />
          )}
          {actions.includes("postpone") && nextPeriodName && (
            <ListRow
              icon="alarm-clock"
              title={t("today.postponeToPeriod", { period: nextPeriodName })}
              description={t("today.onlyToday")}
              hasChevron={false}
              disabled={isClosing}
              onPress={() =>
                postpone({
                  entry,
                  minutes: 0,
                  message: t("today.postponePeriodMessage", { name, period: nextPeriodName }),
                })
              }
            />
          )}
          {actions.includes("editThis") && (
            <ListRow
              icon="clock"
              title={timing.kind === "time" ? t("today.editTime") : t("today.editPeriod")}
              description={t("today.onlyToday", { context })}
              disabled={isClosing}
              onPress={() => setStep("editTiming")}
            />
          )}
          {actions.includes("reschedule") && (
            <ListRow
              icon="calendar-sync"
              title={t("today.reschedule")}
              description={t("today.rescheduleHint")}
              disabled={isClosing}
              onPress={() => setStep("rescheduleDay")}
            />
          )}
          {actions.includes("skip") && (
            <ListRow
              icon="skip-forward"
              title={t("today.skip", { context })}
              description={t("today.onlyToday", { context })}
              hasChevron={false}
              disabled={isClosing}
              onPress={() => skipDay({ entry })}
            />
          )}
          {actions.includes("undo") && occurrence && (
            <ListRow
              icon="undo-2"
              title={t("today.undo")}
              description={t("today.undoHint")}
              hasChevron={false}
              disabled={isClosing}
              onPress={() => undoFromSheet({ occurrence })}
            />
          )}
          {actions.includes("goToMoved") && moved && (
            <ListRow
              icon="calendar-arrow-up"
              title={t("today.goToMoved", { day: formatDay(moved.day) })}
              description={t("today.goToMovedHint")}
              disabled={isClosing}
              onPress={() => goToMoved(moved)}
            />
          )}
          {actions.includes("undoReschedule") && moved && (
            <ListRow
              icon="undo-2"
              title={t("today.undoReschedule")}
              description={t("today.undoRescheduleHint")}
              hasChevron={false}
              disabled={isClosing}
              onPress={() => undoMove({ entry, moved })}
            />
          )}
          {activityActions.length > 0 && (
            <View className="mt-3 mb-1">
              <Text variant="caption" color="text-muted">
                {t("activityActions.group")}
              </Text>
            </View>
          )}
          {activityActions.length > 0 && (
            <ListRow
              icon="list"
              title={t("activityActions.details")}
              description={t("activityActions.detailsHint")}
              disabled={isClosing}
              onPress={() => showDetails({ entry })}
            />
          )}
          {activityActions.includes("edit") && (
            <ListRow
              icon="pencil"
              title={t("activityActions.edit")}
              description={t("activityActions.editHint")}
              disabled={isClosing}
              onPress={() => editActivity({ entry })}
            />
          )}
          {activityActions.includes("duplicate") && (
            <ListRow
              icon="copy"
              title={t("activityActions.duplicate")}
              description={t("activityActions.duplicateHint")}
              disabled={isClosing}
              onPress={() => duplicate({ entry })}
            />
          )}
          {activityActions.includes("end") && (
            <ListRow
              icon="circle-stop"
              title={t("activityActions.end")}
              description={t("activityActions.endHint")}
              hasChevron={false}
              disabled={isClosing}
              onPress={() => end({ entry })}
            />
          )}
          {activityActions.includes("delete") && (
            <ListRow
              icon="trash-2"
              title={t("activityActions.remove")}
              description={entry.activity.repeat.kind === "once" ? t("activityActions.removeOnceHint") : t("activityActions.removeHint")}
              disabled={isClosing}
              onPress={() => setStep("removeActivity")}
            />
          )}
        </View>
      )}
    </Sheet>
  );
}
