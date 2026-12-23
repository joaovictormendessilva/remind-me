import { Fragment } from "react";
import { View } from "react-native";

import { Divider } from "@/shared/components/divider";
import { SectionCard } from "@/shared/components/section-card";
import type { ClockTime } from "@/shared/utils/date-time";

import { OccurrenceRow } from "./occurrence-row";

import type { DatedEntry } from "../../model/schedule/schedule-rules";

type OccurrenceListProps = {
  label: string;
  entries: DatedEntry[];
  dayEnd: ClockTime;
};

export function OccurrenceList({ label, entries, dayEnd }: OccurrenceListProps) {
  return (
    <SectionCard label={label}>
      <View>
        {entries.map((entry, index) => (
          <Fragment key={`${entry.day}-${entry.occurrence?.id ?? "planned"}`}>
            {index > 0 && <Divider />}
            <OccurrenceRow entry={entry} dayEnd={dayEnd} />
          </Fragment>
        ))}
      </View>
    </SectionCard>
  );
}
