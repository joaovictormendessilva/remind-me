import { useMutation, useQueryClient } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

export const useBackToNotDone = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: occurrenceService.backToNotDone,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
