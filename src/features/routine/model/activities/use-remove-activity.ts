import { useMutation, useQueryClient } from "@tanstack/react-query";

import { activityService } from "./activity-service";

export const useRemoveActivity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: activityService.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
