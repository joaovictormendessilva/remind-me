import { useMutation, useQueryClient } from "@tanstack/react-query";

import { dayPeriodsService } from "./day-periods-service";

export const useChangeDayTime = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: dayPeriodsService.change,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
