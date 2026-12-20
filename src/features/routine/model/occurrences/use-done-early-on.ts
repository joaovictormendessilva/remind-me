import { useQuery } from "@tanstack/react-query";

import { occurrenceService } from "./occurrence-service";

import type { AppDay } from "../settings/settings-types";

type UseDoneEarlyOnParams = {
  day: AppDay;
};

export const useDoneEarlyOn = (params: UseDoneEarlyOnParams) =>
  useQuery({ queryKey: ["routine", "occurrences", "doneEarly", params], queryFn: () => occurrenceService.listDoneEarlyOn(params) });
