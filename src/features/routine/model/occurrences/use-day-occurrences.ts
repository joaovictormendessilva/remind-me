import { useQuery } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

import type { AppDay } from "../settings/settings-types";

type UseDayOccurrencesParams = {
  day: AppDay;
};

export const useDayOccurrences = (params: UseDayOccurrencesParams) =>
  useQuery({ queryKey: ["routine", "occurrences", params], queryFn: () => occurrenceService.listByDay(params) });
