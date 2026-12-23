import { useMutation, useQueryClient } from "@tanstack/react-query";

import { backupService } from "./backup-service";

export const useRestoreBackup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: backupService.restore,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routine"] }),
  });
};
