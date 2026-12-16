import { Fragment } from "react";
import { View } from "react-native";

import { Card } from "@/shared/components/card";
import { Text } from "@/shared/components/text";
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
    <View className="gap-2">
      <Text variant="small-strong" color="text-muted">
        {label}
      </Text>
      <Card>
        <View>
          {entries.map((entry, index) => (
            <Fragment key={`${entry.day}-${entry.occurrence?.id ?? "planned"}`}>
              {index > 0 && <View className="my-1 h-px bg-background" />}
              <OccurrenceRow entry={entry} dayEnd={dayEnd} />
            </Fragment>
          ))}
        </View>
      </Card>
    </View>
  );
}
