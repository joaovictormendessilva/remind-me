import { useMutation, useQueryClient } from "@tanstack/react-query";

import { settingsService } from "./settings-service";

export const useSaveFirstWeekday = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: settingsService.saveFirstWeekday,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine", "settings"] }),
  });
};
