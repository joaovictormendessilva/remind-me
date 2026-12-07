import { useMutation, useQueryClient } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

export const useBackToPending = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: occurrenceService.backToPending,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
