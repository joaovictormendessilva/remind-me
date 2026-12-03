import { useTranslation } from "react-i18next";

import { parseClockTime, type ClockTime } from "./date-time";
import { useDeviceCalendar } from "./use-device-calendar";

export const useFormatTime = () => {
  const { i18n } = useTranslation();
  const { uses24HourClock } = useDeviceCalendar();
  const timeFormat = new Intl.DateTimeFormat(i18n.language, {
    hour: "numeric",
    minute: "2-digit",
    hour12: !uses24HourClock,
  });

  return (value: ClockTime) => {
    const { hours, minutes } = parseClockTime(value);
    const moment = new Date();
    moment.setHours(hours, minutes, 0, 0);

    return timeFormat.format(moment);
  };
};
