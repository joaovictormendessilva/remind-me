import { useQuery } from "@tanstack/react-query";

import { settingsService } from "./settings-service";

export const useFrozenUntil = () =>
  useQuery({ queryKey: ["routine", "frozenUntil"], queryFn: settingsService.getFrozenUntil });
