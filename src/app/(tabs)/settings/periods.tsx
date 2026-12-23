import { router } from "expo-router";

import { DayPeriods } from "@/features/routine/components/day-periods/day-periods";

export default function DayPeriodsScreen() {
  return <DayPeriods onBack={() => router.back()} />;
}
