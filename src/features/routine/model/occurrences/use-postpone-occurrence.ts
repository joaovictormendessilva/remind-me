import { useMutation, useQueryClient } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

export const usePostponeOccurrence = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: occurrenceService.postpone,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
