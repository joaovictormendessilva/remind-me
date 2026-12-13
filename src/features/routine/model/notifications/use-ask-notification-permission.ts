import { useMutation, useQueryClient } from "@tanstack/react-query";

import { notificationService } from "./notification-service";

export const useAskNotificationPermission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: notificationService.askPermission,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
