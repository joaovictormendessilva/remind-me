import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { HeaderButton } from "@/shared/components/header-button";
import { PageHeader } from "@/shared/components/page-header";
import { parseCalendarDate, toLocalDate } from "@/shared/utils/date-time";

import type { AppDay } from "../../model/settings/settings-types";

type WeekHeaderProps = {
  week: AppDay[];
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export function WeekHeader({ week, hasNext, onPrevious, onNext }: WeekHeaderProps) {
  const { t, i18n } = useTranslation();
  const first = week[0];
  const last = week[week.length - 1];
  const dayMonthFormat = new Intl.DateTimeFormat(i18n.language, { day: "numeric", month: "short" });
  const lastText = dayMonthFormat.format(toLocalDate(last));
  const startsWithDay = lastText.startsWith(String(parseCalendarDate(last).day));
  const isSameMonth = parseCalendarDate(first).month === parseCalendarDate(last).month;
  const firstText = isSameMonth && startsWithDay ? String(parseCalendarDate(first).day) : dayMonthFormat.format(toLocalDate(first));

  return (
    <PageHeader
      label={t("dashboard.label")}
      labelIcon="chart-column"
      title={t("dashboard.weekTitle", { first: firstText, last: lastText })}
      action={
        <View className="flex-row gap-2">
          <HeaderButton icon="chevron-left" label={t("dashboard.previousWeek")} onPress={onPrevious} />
          <HeaderButton icon="chevron-right" label={t("dashboard.nextWeek")} disabled={!hasNext} onPress={onNext} />
        </View>
      }
    />
  );
}
