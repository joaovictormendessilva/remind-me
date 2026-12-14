import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { readDeviceCalendar } from "@/shared/utils/device-calendar";

import { categoryService } from "./categories/category-service";
import { occurrenceService } from "./occurrences/occurrence-service";
import { settingsService } from "./settings/settings-service";

type RoutineStartupParams = { databaseReady: boolean };

type StartupState = { ready: boolean; error?: Error };

export const useRoutineStartup = ({ databaseReady }: RoutineStartupParams) => {
  const { t } = useTranslation();
  const [state, setState] = useState<StartupState>({ ready: false });

  useEffect(() => {
    if (!databaseReady) return;

    categoryService
      .createDefaults({ t })
      .then(() => occurrenceService.writePastDays({ now: new Date() }))
      .then(() => settingsService.keepFirstTimeZone({ timeZone: readDeviceCalendar().timeZone }))
      .then(() => setState({ ready: true }))
      .catch((error: Error) => setState({ ready: false, error }));
  }, [databaseReady, t]);

  return state;
};
