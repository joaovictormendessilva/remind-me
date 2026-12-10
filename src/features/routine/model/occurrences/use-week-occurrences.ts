import { useQuery } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";
import type { AppDay } from "../settings/settings-types";

type UseWeekOccurrencesParams = {
  first: AppDay;
  last: AppDay;
};

export const useWeekOccurrences = (params: UseWeekOccurrencesParams) =>
  useQuery({ queryKey: ["routine", "occurrences", "week", params], queryFn: () => occurrenceService.listBetween(params) });
