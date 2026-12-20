import { useQuery } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

import type { ActivityParams } from "../activities/activity-types";

export const useActivityOccurrences = (params: ActivityParams) =>
  useQuery({ queryKey: ["routine", "occurrences", "activity", params], queryFn: () => occurrenceService.listByActivity(params) });
