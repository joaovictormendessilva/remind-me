import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { HeaderButton } from "@/shared/components/header-button";
import { PageHeader } from "@/shared/components/page-header";
import { addMonths, toCalendarDate, toLocalDate, type YearMonth } from "@/shared/utils/date-time";
import { capitalize } from "@/shared/utils/text";

type MonthHeaderProps = {
  month: YearMonth;
  onChange: (month: YearMonth) => void;
};

export function MonthHeader({ month, onChange }: MonthHeaderProps) {
  const { t, i18n } = useTranslation();
  const firstDay = toLocalDate(toCalendarDate({ ...month, day: 1 }));
  const title = capitalize({ text: new Intl.DateTimeFormat(i18n.language, { month: "long" }).format(firstDay) });

  return (
    <PageHeader
      label={t("calendar.label", { year: month.year })}
      labelIcon="sparkles"
      title={title}
      action={
        <View className="flex-row gap-2">
          <HeaderButton icon="chevron-left" label={t("calendar.previousMonth")} onPress={() => onChange(addMonths({ month, amount: -1 }))} />
          <HeaderButton icon="chevron-right" label={t("calendar.nextMonth")} onPress={() => onChange(addMonths({ month, amount: 1 }))} />
        </View>
      }
    />
  );
}
