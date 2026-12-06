import { createContext, PropsWithChildren, useContext } from "react";

import type { ClockTime } from "@/shared/utils/date-time";

import { defaultDayEnd, defaultPeriodStarts } from "./settings/settings-constants";
import type { PeriodStarts } from "./settings/settings-types";

type RoutineMemory = {
  dayEnd: ClockTime;
  periodStarts: PeriodStarts;
};

const RoutineMemoryContext = createContext<RoutineMemory | null>(null);

export function RoutineMemoryProvider({ children }: PropsWithChildren) {
  return <RoutineMemoryContext value={{ dayEnd: defaultDayEnd, periodStarts: defaultPeriodStarts }}>{children}</RoutineMemoryContext>;
}

export const useRoutineMemory = () => {
  const memory = useContext(RoutineMemoryContext);

  if (!memory) {
    throw new Error("useRoutineMemory must be used inside RoutineMemoryProvider");
  }

  return memory;
};
