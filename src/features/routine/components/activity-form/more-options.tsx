import { useState } from "react";
import { useController, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Card } from "@/shared/components/card";
import { Divider } from "@/shared/components/divider";
import { Icon } from "@/shared/components/icon";
import { SegmentedControl } from "@/shared/components/segmented-control";
import { Text } from "@/shared/components/text";
import { clockTimeBefore } from "@/shared/utils/date-time";
import { useFormatTime } from "@/shared/utils/use-format-time";

import type { ActivityFormValues } from "./activity-form-types";

const toleranceOptions = [0, 5, 10, 15];

const remindBeforeOptions = [0, 5, 15, 30];

export function MoreOptions() {
  const { t } = useTranslation();
  const formatTime = useFormatTime();
  const [open, setOpen] = useState(false);
  const tolerance = useController<ActivityFormValues, "toleranceMinutes">({ name: "toleranceMinutes" });
  const remindBefore = useController<ActivityFormValues, "remindBeforeMinutes">({ name: "remindBeforeMinutes" });
  const time = useWatch<ActivityFormValues, "time">({ name: "time" });
  const minutesBefore = remindBefore.field.value;

  const minuteOptions = (values: number[]) =>
    values.map((minutes) => ({ value: minutes, label: t("activityForm.minutes", { count: minutes }) }));

  const remindHint = () => {
    if (!time) {
      return minutesBefore > 0
        ? t("activityForm.remindEarlyNoTime", { count: minutesBefore })
        : t("activityForm.remindAtTimeNoTime");
    }

    if (minutesBefore === 0) return t("activityForm.remindAtTime", { time: formatTime(time) });

    return t("activityForm.remindEarly", {
      remindAt: formatTime(clockTimeBefore({ time, minutes: minutesBefore })),
      count: minutesBefore,
      time: formatTime(time),
    });
  };

  return (
    <View className="gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        className="min-h-11 flex-row items-center gap-1.5 self-center rounded-md px-3 active:bg-accent-soft"
      >
        <Text variant="small-strong" color="text-muted">
          {t("activityForm.moreOptions")}
        </Text>
        <Icon name={open ? "chevron-up" : "chevron-down"} size="sm" color="text-muted" />
      </Pressable>

      {open && (
        <Card>
          <View className="gap-1">
            <Text variant="body">{t("activityForm.remindBefore")}</Text>
            <Text variant="small" color="text-muted">
              {remindHint()}
            </Text>
          </View>
          <SegmentedControl
            options={minuteOptions(remindBeforeOptions)}
            value={minutesBefore}
            onChange={remindBefore.field.onChange}
          />

          <Divider />
          <View className="gap-1">
            <Text variant="body">{t("activityForm.tolerance")}</Text>
            <Text variant="small" color="text-muted">
              {t("activityForm.toleranceHint")}
            </Text>
          </View>
          <SegmentedControl
            options={minuteOptions(toleranceOptions)}
            value={tolerance.field.value}
            onChange={tolerance.field.onChange}
          />
        </Card>
      )}
    </View>
  );
}
