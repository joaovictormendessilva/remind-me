import { useCalendars } from "expo-localization";

import { toDeviceCalendar } from "./device-calendar";

export const useDeviceCalendar = () => {
  const [calendar] = useCalendars();

  return toDeviceCalendar(calendar);
};
