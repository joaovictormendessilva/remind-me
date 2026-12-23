import { useQuery } from "@tanstack/react-query";

import { useRefetchOnReturn } from "@/shared/utils/use-refetch-on-return";

import { notificationService } from "./notification-service";

export const useExactAlarmPermission = () => {
  const query = useQuery({ queryKey: ["routine", "exactAlarmPermission"], queryFn: notificationService.canUseExactAlarms });
  useRefetchOnReturn({ refetch: query.refetch });

  return query;
};
