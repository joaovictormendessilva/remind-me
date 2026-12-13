import { useTranslation } from "react-i18next";

import { formatTime, type ClockTime } from "./date-time";
import { useDeviceCalendar } from "./use-device-calendar";

export const useFormatTime = () => {
  const { i18n } = useTranslation();
  const { uses24HourClock } = useDeviceCalendar();

  return (time: ClockTime) => formatTime({ time, language: i18n.language, uses24HourClock });
};
