import { useQuery } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

import type { AppDay } from "../settings/settings-types";

type OccurrencesBetweenParams = {
  first: AppDay;
  last: AppDay;
};

export const useOccurrencesBetween = (params: OccurrencesBetweenParams) =>
  useQuery({ queryKey: ["routine", "occurrences", "between", params], queryFn: () => occurrenceService.listBetween(params) });
