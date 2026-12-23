import { useMutation, useQueryClient } from "@tanstack/react-query";

import { settingsService } from "./settings-service";

export const useSaveLanguage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: settingsService.saveLanguage,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine", "settings"] }),
  });
};
