import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { LabelChip } from "@/shared/components/label-chip";
import { Text } from "@/shared/components/text";
import { useFormatShortDate } from "@/shared/utils/use-format-short-date";

import { useFactText } from "./use-fact-text";

import type { ActivityChange } from "../../model/activity-changes/activity-change-types";

type ChangeRowProps = {
  change: ActivityChange;
};

export function ChangeRow({ change }: ChangeRowProps) {
  const { t } = useTranslation();
  const formatShortDate = useFormatShortDate();
  const { timingText, daysText, dayText } = useFactText();

  const textsOf = () => {
    if (change.field === "timing") {
      const { from, to } = change;

      if (from.kind === "time" && to.kind === "time" && from.time === to.time) {
        const minutes = (count: number) => t("activityForm.minutes", { count });

        return { title: t("activityForm.tolerance"), detail: `${minutes(from.toleranceMinutes)} → ${minutes(to.toleranceMinutes)}` };
      }

      const titles = { time: t("activityForm.time"), period: t("activityForm.inPeriod") };
      const title = from.kind === to.kind ? titles[from.kind] : t("activityForm.when");

      return { title, detail: `${timingText(from)} → ${timingText(to)}` };
    }
    if (change.field === "days") return { title: t("activityDetails.days"), detail: `${daysText(change.from)} → ${daysText(change.to)}` };
    if (change.field === "date") return { title: t("activityForm.date"), detail: `${dayText(change.from)} → ${dayText(change.to)}` };
    if (change.field === "start") return { title: t("activityForm.startOn"), detail: `${dayText(change.from)} → ${dayText(change.to)}` };

    return { title: t("activityForm.endOn"), detail: `${dayText(change.from)} → ${dayText(change.to)}` };
  };

  const { title, detail } = textsOf();

  return (
    <View className="flex-row items-center gap-3 py-2.5">
      <LabelChip label={formatShortDate(change.fromDay)} />
      <View className="flex-1 gap-1">
        <Text variant="body-strong">{title}</Text>
        <Text variant="caption" color="text-muted">
          {detail}
        </Text>
      </View>
    </View>
  );
}
