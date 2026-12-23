import { LabelChip } from "@/shared/components/label-chip";

import type { ActivityTiming } from "../../model/activities/activity-types";
import { useFormatTiming } from "../use-format-timing";

type TimeChipProps = {
  timing: ActivityTiming;
  isFaded?: boolean;
};

export function TimeChip({ timing, isFaded = false }: TimeChipProps) {
  const formatTiming = useFormatTiming();

  return <LabelChip label={formatTiming(timing)} isFaded={isFaded} />;
}
