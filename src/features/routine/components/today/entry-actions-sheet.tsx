import { Ref, useImperativeHandle, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import type { IconName } from "@/shared/components/icon";
import { ListRow } from "@/shared/components/list-row";
import { Sheet, SheetHandle } from "@/shared/components/sheet";
import { useSnackbar } from "@/shared/components/snackbar";
import { Text } from "@/shared/components/text";
import { clockTimeOf, type ClockTime } from "@/shared/utils/date-time";
import { useFormatTime } from "@/shared/utils/use-format-time";
import { useNow } from "@/shared/utils/use-now";

import { DoneTimeStep } from "./done-time-step";
import { EntryMeta } from "./entry-meta";
import { TimeChip } from "./time-chip";
import type { Category } from "../../model/categories/category-types";
import { occurrenceRules } from "../../model/occurrences/occurrence-rules";
import type { Occurrence } from "../../model/occurrences/occurrence-types";
import { useBackToPending } from "../../model/occurrences/use-back-to-pending";
import { useConfirmOccurrence } from "../../model/occurrences/use-confirm-occurrence";
import { useSkipOccurrence } from "../../model/occurrences/use-skip-occurrence";
import type { DayEntry } from "../../model/schedule/schedule-rules";
import type { AppDay } from "../../model/settings/settings-types";

export type OpenEntryParams = {
  entry: DayEntry;
  category?: Category;
};

export type EntryActionsHandle = {
  open: (params: OpenEntryParams) => void;
};

type SheetStep = "actions" | "doneTime";

type EntryParams = {
  entry: DayEntry;
};

type MarkDoneParams = EntryParams & {
  doneTime?: ClockTime;
};

type UndoParams = {
  occurrence: Occurrence;
};

type WithUndoParams = {
  message: string;
  icon: IconName;
};

type EntryActionsSheetProps = {
  ref?: Ref<EntryActionsHandle>;
  day: AppDay;
  today: AppDay;
};

export function EntryActionsSheet({ ref, day, today }: EntryActionsSheetProps) {
  const { t } = useTranslation();
  const formatTime = useFormatTime();
  const now = useNow();
  const snackbar = useSnackbar();
  const confirmOccurrence = useConfirmOccurrence();
  const backToPending = useBackToPending();
  const skipOccurrence = useSkipOccurrence();
  const sheet = useRef<SheetHandle>(null);
  const [opened, setOpened] = useState<OpenEntryParams | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [step, setStep] = useState<SheetStep>("actions");

  useImperativeHandle(ref, () => ({
    open: (params) => {
      snackbar.hide();
      setOpened(params);
      setIsClosing(false);
      setStep("actions");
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

  const withUndo = ({ message, icon }: WithUndoParams) => ({
    onSuccess: (saved: Occurrence) =>
      snackbar.show({ message, icon, action: { label: t("today.undo"), onPress: () => undo({ occurrence: saved }) } }),
    onError: showSaveError,
  });

  const markDone = ({ entry, doneTime }: MarkDoneParams) => {
    const tappedAt = new Date();
    const time = formatTime(doneTime ?? clockTimeOf(tappedAt));
    closeSheet();
    confirmOccurrence.mutate(
      { activity: entry.activity, occurrence: entry.occurrence, day, now: tappedAt, doneTime },
      withUndo({ message: t("today.doneMessage", { name: entry.activity.name, time }), icon: "check" }),
    );
  };

  const skipToday = ({ entry }: EntryParams) => {
    closeSheet();
    skipOccurrence.mutate(
      { activity: entry.activity, occurrence: entry.occurrence, day, now: new Date() },
      withUndo({ message: t("today.skipMessage", { name: entry.activity.name }), icon: "skip-forward" }),
    );
  };

  const undoFromSheet = ({ occurrence }: UndoParams) => {
    closeSheet();
    undo({ occurrence });
  };

  if (!opened) return <Sheet ref={sheet} />;

  const { entry, category } = opened;
  const actions = occurrenceRules.actionsFor({ entry, day, today });
  const { occurrence } = entry;

  return (
    <Sheet ref={sheet}>
      <View className="flex-row items-center gap-3">
        <TimeChip timing={entry.timing} />
        <View className="flex-1 gap-1">
          <Text variant="title">{entry.activity.name}</Text>
          <EntryMeta entry={entry} category={category} />
        </View>
      </View>
      <View className="h-px bg-background" />
      {step === "doneTime" && (
        <DoneTimeStep
          entry={entry}
          day={day}
          disabled={isClosing}
          onBack={() => setStep("actions")}
          onConfirm={(time) => markDone({ entry, doneTime: time })}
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
          {actions.includes("doneAtTime") && (
            <ListRow
              icon="history"
              title={t("today.doneAtTime")}
              description={t("today.doneAtTimeHint")}
              disabled={isClosing}
              onPress={() => setStep("doneTime")}
            />
          )}
          {actions.includes("skip") && (
            <ListRow
              icon="skip-forward"
              title={t("today.skip")}
              description={t("today.skipHint")}
              hasChevron={false}
              disabled={isClosing}
              onPress={() => skipToday({ entry })}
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
        </View>
      )}
    </Sheet>
  );
}
