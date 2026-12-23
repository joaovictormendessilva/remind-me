import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Divider } from "@/shared/components/divider";
import type { IconName } from "@/shared/components/icon";
import { IconTile } from "@/shared/components/icon-tile";
import { SectionCard } from "@/shared/components/section-card";
import { Text } from "@/shared/components/text";
import { toLocalDate } from "@/shared/utils/date-time";

import type { DatedEntry } from "../../model/schedule/schedule-rules";
import type { WeekSummary } from "../../model/week-summary/week-summary-types";

const shownNames = 3;

type CountRow = {
  icon: IconName;
  label: string;
  entries: DatedEntry[];
  hint?: string;
};

type WeekCountsCardProps = {
  summary: WeekSummary;
};

export function WeekCountsCard({ summary }: WeekCountsCardProps) {
  const { t, i18n } = useTranslation();
  const weekdayFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "short" });

  const namesOf = (entries: DatedEntry[]) => {
    const names = entries
      .slice(0, shownNames)
      .map(({ activity, day }) => t("dashboard.onDay", { name: activity.name, day: weekdayFormat.format(toLocalDate(day)) }));
    const rest = entries.length - shownNames;

    return [...names, ...(rest > 0 ? [t("dashboard.andMore", { count: rest })] : [])].join(", ");
  };

  const rows = [
    { icon: "clock-check", label: t("dashboard.doneOnTime"), entries: summary.doneOnTime, hint: t("dashboard.doneOnTimeHint") },
    { icon: "clock-arrow-up", label: t("dashboard.doneLate"), entries: summary.doneLate },
    { icon: "circle-slash", label: t("dashboard.notDone"), entries: summary.notDone },
    { icon: "skip-forward", label: t("dashboard.skipped"), entries: summary.skipped },
  ] satisfies CountRow[];

  return (
    <SectionCard label={t("dashboard.weekCounts")}>
      <View>
        {rows.map((row, index) => {
          const detail = row.hint ?? namesOf(row.entries);

          return (
            <Fragment key={row.label}>
              {index > 0 && <Divider />}
              <View className="flex-row items-center gap-3 py-2">
                <IconTile icon={row.icon} />
                <View className="flex-1 gap-0.5">
                  <Text variant="body">{row.label}</Text>
                  {detail.length > 0 && (
                    <Text variant="small" color="text-muted" numberOfLines={2}>
                      {detail}
                    </Text>
                  )}
                </View>
                <Text variant="title">{row.entries.length}</Text>
              </View>
            </Fragment>
          );
        })}
      </View>
    </SectionCard>
  );
}
