import { useMutation, useQueryClient } from "@tanstack/react-query";

import { activityService } from "./activity-service";

export const useEditActivity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: activityService.edit,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
