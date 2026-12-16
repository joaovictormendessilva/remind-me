import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { LabelChip } from "@/shared/components/label-chip";
import { Text } from "@/shared/components/text";
import { toLocalDate, type ClockTime } from "@/shared/utils/date-time";
import { useFormatShortDate } from "@/shared/utils/use-format-short-date";
import { useFormatShortWeekday } from "@/shared/utils/use-format-short-weekday";
import { useFormatTime } from "@/shared/utils/use-format-time";

import { occurrenceRules } from "../../model/occurrences/occurrence-rules";
import type { DatedEntry } from "../../model/schedule/schedule-rules";
import { EntryMeta } from "../entry-meta";

type OccurrenceRowProps = {
  entry: DatedEntry;
  dayEnd: ClockTime;
};

export function OccurrenceRow({ entry, dayEnd }: OccurrenceRowProps) {
  const { t, i18n } = useTranslation();
  const formatShortDate = useFormatShortDate();
  const formatShortWeekday = useFormatShortWeekday();
  const formatTime = useFormatTime();
  const localDay = toLocalDate(entry.day);
  const dayNumber = new Intl.DateTimeFormat(i18n.language, { day: "2-digit" }).format(localDay);
  const plannedTime = entry.timing.kind === "time" ? formatTime(entry.timing.time) : t(`periods.${entry.timing.period}`);
  const note = entry.occurrence ? occurrenceRules.recordedNoteOf({ occurrence: entry.occurrence, dayEnd }) : null;

  return (
    <View className="flex-row items-center gap-3 py-2.5">
      <LabelChip label={`${formatShortWeekday(localDay)} ${dayNumber}`} />
      <View className="flex-1 gap-1">
        {entry.status === "pending" ? (
          <Text variant="small-strong" color="text-muted">
            {t("activityDetails.pending")}
          </Text>
        ) : (
          <EntryMeta entry={entry} />
        )}
        {note?.kind === "otherDay" && (
          <Text variant="caption" color="text-muted">
            {t("activityDetails.recordedOn", { day: formatShortDate(note.day) })}
          </Text>
        )}
        {note?.kind === "later" && (
          <Text variant="caption" color="text-muted">
            {t("activityDetails.recordedAt", { time: formatTime(note.time) })}
          </Text>
        )}
      </View>
      <Text variant="small" color="text-muted">
        {plannedTime}
      </Text>
    </View>
  );
}
