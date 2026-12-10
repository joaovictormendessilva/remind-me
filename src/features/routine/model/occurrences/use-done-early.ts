import { useMutation, useQueryClient } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

export const useDoneEarly = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: occurrenceService.doneEarly,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
