import { useQuery } from "@tanstack/react-query";

import { useRefetchOnReturn } from "@/shared/utils/use-refetch-on-return";

import { notificationService } from "./notification-service";

export const useNotificationPermission = () => {
  const query = useQuery({ queryKey: ["routine", "notificationPermission"], queryFn: notificationService.getPermission });
  useRefetchOnReturn({ refetch: query.refetch });

  return query;
};
