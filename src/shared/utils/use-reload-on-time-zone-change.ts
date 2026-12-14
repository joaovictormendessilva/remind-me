import { reloadAppAsync } from "expo";
import { useEffect } from "react";

import { isDeviceOffsetOutdated } from "./device-calendar";
import { useNow } from "./use-now";

const outdatedAtStart = isDeviceOffsetOutdated({ moment: new Date() });

export const useReloadOnTimeZoneChange = () => {
  const now = useNow();

  useEffect(() => {
    if (outdatedAtStart || !isDeviceOffsetOutdated({ moment: now })) return;

    reloadAppAsync("time zone changed");
  }, [now]);
};
