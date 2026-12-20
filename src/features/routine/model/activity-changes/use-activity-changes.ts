import { useQuery } from "@tanstack/react-query";

import { activityChangeService } from "./activity-change-service";

import type { ActivityParams } from "../activities/activity-types";

export const useActivityChanges = (params: ActivityParams) =>
  useQuery({ queryKey: ["routine", "activityChanges", params], queryFn: () => activityChangeService.listByActivity(params) });
