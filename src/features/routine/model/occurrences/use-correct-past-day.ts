import { useMutation, useQueryClient } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

export const useCorrectPastDay = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: occurrenceService.correctPastDay,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
