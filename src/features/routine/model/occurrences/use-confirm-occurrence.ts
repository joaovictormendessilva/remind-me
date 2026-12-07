import { useMutation, useQueryClient } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

export const useConfirmOccurrence = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: occurrenceService.confirm,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
