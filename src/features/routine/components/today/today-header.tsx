import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { HeaderButton } from "@/shared/components/header-button";
import { PageHeader } from "@/shared/components/page-header";
import { routes } from "@/shared/constants/routes";
import { toLocalDate } from "@/shared/utils/date-time";

import type { AppDay } from "../../model/settings/settings-types";

type TodayHeaderProps = {
  day: AppDay;
  isToday: boolean;
};

export function TodayHeader({ day, isToday }: TodayHeaderProps) {
  const { t, i18n } = useTranslation();
  const date = toLocalDate(day);
  const weekday = new Intl.DateTimeFormat(i18n.language, { weekday: "long" }).format(date);
  const title = new Intl.DateTimeFormat(i18n.language, { day: "numeric", month: "long" }).format(date);
  const label = isToday ? t("today.todayLabel", { weekday }) : weekday;

  return (
    <PageHeader
      label={label}
      labelIcon="sparkles"
      title={title}
      action={<HeaderButton icon="calendar" label={t("today.openCalendar")} onPress={() => router.navigate(routes.calendar)} />}
    />
  );
}
