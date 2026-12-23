import { Fragment } from "react";
import { View } from "react-native";

import { Divider } from "@/shared/components/divider";
import { SectionCard } from "@/shared/components/section-card";

import { OccurrenceRow } from "./occurrence-row";

import type { DatedEntry } from "../../model/schedule/schedule-rules";

type OccurrenceListProps = {
  label: string;
  entries: DatedEntry[];
};

export function OccurrenceList({ label, entries }: OccurrenceListProps) {
  return (
    <SectionCard label={label}>
      <View>
        {entries.map((entry, index) => (
          <Fragment key={`${entry.day}-${entry.occurrence?.id ?? "planned"}`}>
            {index > 0 && <Divider />}
            <OccurrenceRow entry={entry} />
          </Fragment>
        ))}
      </View>
    </SectionCard>
  );
}
