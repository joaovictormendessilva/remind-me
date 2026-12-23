import { useDeviceCalendar } from "@/shared/utils/use-device-calendar";

import { defaultSettings } from "./settings-constants";
import { settingsRules } from "./settings-rules";
import { useSettings } from "./use-settings";

export const useFirstWeekday = () => {
  const { data: { firstWeekday } = defaultSettings } = useSettings();
  const device = useDeviceCalendar();

  return settingsRules.firstWeekdayOf({ firstWeekday, deviceFirstWeekday: device.firstWeekday });
};
