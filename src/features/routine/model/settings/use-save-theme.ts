import { useMutation, useQueryClient } from "@tanstack/react-query";

import { settingsService } from "./settings-service";

export const useSaveTheme = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: settingsService.saveTheme,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine", "settings"] }),
  });
};
