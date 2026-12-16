import { useQuery } from "@tanstack/react-query";

import { activityService } from "./activity-service";
import type { ActivityParams } from "./activity-types";

export const useActivity = ({ activityId }: ActivityParams) =>
  useQuery({
    queryKey: ["routine", "activities"],
    queryFn: activityService.list,
    select: (activities) => activities.find(({ id }) => id === activityId) ?? null,
  });
