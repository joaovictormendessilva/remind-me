import { useMutation, useQueryClient } from "@tanstack/react-query";

import { activityService } from "./activity-service";

export const useCreateActivity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: activityService.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
