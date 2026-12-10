import { useMutation, useQueryClient } from "@tanstack/react-query";

import { activityService } from "./activity-service";

export const useUndoEndActivity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: activityService.undoEnd,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
