import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { LabelChip } from "@/shared/components/label-chip";
import { Text } from "@/shared/components/text";
import { toLocalDate } from "@/shared/utils/date-time";
import { useFormatShortDate } from "@/shared/utils/use-format-short-date";
import { useFormatShortWeekday } from "@/shared/utils/use-format-short-weekday";
import { useFormatTime } from "@/shared/utils/use-format-time";

import { occurrenceRules } from "../../model/occurrences/occurrence-rules";
import type { DatedEntry } from "../../model/schedule/schedule-rules";
import { defaultSettings } from "../../model/settings/settings-constants";
import { settingsRules } from "../../model/settings/settings-rules";
import { useSettings } from "../../model/settings/use-settings";
import { EntryMeta } from "../entry-meta";
import { useFormatTiming } from "../use-format-timing";

type OccurrenceRowProps = {
  entry: DatedEntry;
};

export function OccurrenceRow({ entry }: OccurrenceRowProps) {
  const { t, i18n } = useTranslation();
  const formatShortDate = useFormatShortDate();
  const formatShortWeekday = useFormatShortWeekday();
  const formatTime = useFormatTime();
  const formatTiming = useFormatTiming();
  const { data: settings = defaultSettings } = useSettings();
  const { dayEnd } = settingsRules.clockOn({ ...settings, day: entry.day });
  const localDay = toLocalDate(entry.day);
  const dayNumber = new Intl.DateTimeFormat(i18n.language, { day: "2-digit" }).format(localDay);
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
        {formatTiming(entry.timing)}
      </Text>
    </View>
  );
}
