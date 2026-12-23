import { useMutation, useQueryClient } from "@tanstack/react-query";

import { activityService } from "./activity-service";

export const useMoveToCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: activityService.moveToCategory,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
