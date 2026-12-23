import { useMutation, useQueryClient } from "@tanstack/react-query";

import { notificationService } from "./notification-service";

export const useAskExactAlarmPermission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: notificationService.askExactAlarmPermission,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
