import { useMutation } from "@tanstack/react-query";

import { backupService } from "./backup-service";

export const useSaveBackup = () => useMutation({ mutationFn: backupService.save });
