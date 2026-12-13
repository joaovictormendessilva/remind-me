import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { AppState } from "react-native";

import { notificationService } from "./notification-service";

export const useNotificationPermission = () => {
  const query = useQuery({ queryKey: ["routine", "notificationPermission"], queryFn: notificationService.getPermission });
  const { refetch } = query;

  useEffect(() => {
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") refetch();
    });

    return () => appState.remove();
  }, [refetch]);

  return query;
};
