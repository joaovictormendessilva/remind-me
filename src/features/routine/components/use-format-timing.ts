import { useTranslation } from "react-i18next";

import { useFormatTime } from "@/shared/utils/use-format-time";

import type { ActivityTiming } from "../model/activities/activity-types";

export const useFormatTiming = () => {
  const { t } = useTranslation();
  const formatTime = useFormatTime();

  return (timing: ActivityTiming) => (timing.kind === "time" ? formatTime(timing.time) : t(`periods.${timing.period}`));
};
