import { useMutation, useQueryClient } from "@tanstack/react-query";

import { activityService } from "./activity-service";

export const useEndActivity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: activityService.end,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
