import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { AppState } from "react-native";

import { queryClient } from "@/shared/react-query/query-client";
import { useDeviceCalendar } from "@/shared/utils/use-device-calendar";

import { notificationService } from "./notification-service";

import { routineBackgroundTask } from "../routine-background-task";

type NotificationSyncParams = {
  ready: boolean;
};

export const useNotificationSync = ({ ready }: NotificationSyncParams) => {
  const { t, i18n } = useTranslation();
  const { uses24HourClock } = useDeviceCalendar();
  const language = i18n.language;

  useEffect(() => {
    if (!ready) return;

    const run = () =>
      notificationService.sync({ now: new Date(), t, language, uses24HourClock }).catch((error: Error) => console.warn("notification sync", error));

    notificationService.showWhileOpen();
    routineBackgroundTask.register().catch((error: Error) => console.warn("background refresh register", error));
    run();

    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") run();
    });
    const stopListening = queryClient.getMutationCache().subscribe((event) => {
      if (event.type === "updated" && event.action.type === "success") run();
    });

    return () => {
      appState.remove();
      stopListening();
    };
  }, [ready, t, language, uses24HourClock]);
};
