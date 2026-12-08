import { useMutation, useQueryClient } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

export const useUndoPostpone = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: occurrenceService.undoPostpone,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
