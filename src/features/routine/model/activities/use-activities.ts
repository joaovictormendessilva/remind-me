import { useQuery } from "@tanstack/react-query";

import { activityService } from "./activity-service";

export const useActivities = () => useQuery({ queryKey: ["routine", "activities"], queryFn: activityService.list });
