import { useMutation, useQueryClient } from "@tanstack/react-query";

import { seedService } from "./seed-service";

export const useRunSeed = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: seedService.run,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
