import { useQuery } from "@tanstack/react-query";

import { settingsService } from "./settings-service";

export const useSettings = () => useQuery({ queryKey: ["routine", "settings"], queryFn: settingsService.get });
