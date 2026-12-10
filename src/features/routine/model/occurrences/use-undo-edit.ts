import { useMutation, useQueryClient } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

export const useUndoEdit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: occurrenceService.undoEditThis,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
