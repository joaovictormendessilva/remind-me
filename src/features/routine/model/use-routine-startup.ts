import { useEffect, useState } from "react";

import { i18n } from "@/shared/i18n/i18n";
import { readDeviceCalendar } from "@/shared/utils/device-calendar";

import { categoryService } from "./categories/category-service";
import { occurrenceService } from "./occurrences/occurrence-service";
import { settingsService } from "./settings/settings-service";

type RoutineStartupParams = { databaseReady: boolean };

type StartupState = { ready: boolean; error?: Error };

export const useRoutineStartup = ({ databaseReady }: RoutineStartupParams) => {
  const [state, setState] = useState<StartupState>({ ready: false });

  useEffect(() => {
    if (!databaseReady) return;

    settingsService
      .applyLanguage()
      .then(() => categoryService.createDefaults({ t: i18n.t }))
      .then(() => occurrenceService.writePastDays({ now: new Date() }))
      .then(() => settingsService.keepFirstTimeZone({ timeZone: readDeviceCalendar().timeZone }))
      .then(() => setState({ ready: true }))
      .catch((error: Error) => setState({ ready: false, error }));
  }, [databaseReady]);

  return state;
};
