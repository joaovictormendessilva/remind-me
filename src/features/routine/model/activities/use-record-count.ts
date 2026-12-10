import { useQuery } from "@tanstack/react-query";

import { activityService } from "./activity-service";
import type { Activity } from "./activity-types";

type UseRecordCountParams = {
  activity: Activity;
};

export const useRecordCount = ({ activity }: UseRecordCountParams) =>
  useQuery({
    queryKey: ["routine", "activities", activity.id, "recordCount"],
    queryFn: () => activityService.recordCount({ activity }),
  });
