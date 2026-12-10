import { useMutation, useQueryClient } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

export const useRescheduleOccurrence = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: occurrenceService.reschedule,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
