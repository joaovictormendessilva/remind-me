import { useQuery } from "@tanstack/react-query";

import { settingsService } from "./settings-service";

export const useTimeZone = () => useQuery({ queryKey: ["routine", "timeZone"], queryFn: settingsService.getTimeZone });
