import { useMutation, useQueryClient } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

export const useSkipOccurrence = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: occurrenceService.skip,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
