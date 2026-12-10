import { useTranslation } from "react-i18next";

import { useFormatTime } from "@/shared/utils/use-format-time";

import { occurrenceRules } from "../../model/occurrences/occurrence-rules";
import type { Period, PeriodStarts } from "../../model/settings/settings-types";

type UsePeriodRangeParams = {
  periodStarts: PeriodStarts;
};

export const usePeriodRange = ({ periodStarts }: UsePeriodRangeParams) => {
  const { t } = useTranslation();
  const formatTime = useFormatTime();

  return (period: Period) => {
    const next = occurrenceRules.nextPeriodOf(period);
    const end = next ? formatTime(periodStarts[next]) : t("today.dayEnd");

    return t("today.periodRange", { start: formatTime(periodStarts[period]), end });
  };
};
