import { useMutation, useQueryClient } from "@tanstack/react-query";

import { settingsService } from "./settings-service";

export const useSaveTimeZone = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: settingsService.saveTimeZone,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine", "timeZone"] }),
  });
};
