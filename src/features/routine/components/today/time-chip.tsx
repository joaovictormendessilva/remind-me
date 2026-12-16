import { useTranslation } from "react-i18next";

import { LabelChip } from "@/shared/components/label-chip";
import { useFormatTime } from "@/shared/utils/use-format-time";

import type { ActivityTiming } from "../../model/activities/activity-types";

type TimeChipProps = {
  timing: ActivityTiming;
  isFaded?: boolean;
};

export function TimeChip({ timing, isFaded = false }: TimeChipProps) {
  const { t } = useTranslation();
  const formatTime = useFormatTime();

  return <LabelChip label={timing.kind === "time" ? formatTime(timing.time) : t(`periods.${timing.period}`)} isFaded={isFaded} />;
}
