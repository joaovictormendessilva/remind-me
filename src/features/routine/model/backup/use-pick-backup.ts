import { useMutation } from "@tanstack/react-query";

import { backupService } from "./backup-service";

export const usePickBackup = () => useMutation({ mutationFn: backupService.pick });
