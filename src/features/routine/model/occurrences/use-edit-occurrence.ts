import { useMutation, useQueryClient } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

export const useEditOccurrence = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: occurrenceService.editThis,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
