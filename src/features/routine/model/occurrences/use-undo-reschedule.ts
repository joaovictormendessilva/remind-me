import { useMutation, useQueryClient } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

export const useUndoReschedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: occurrenceService.undoReschedule,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
