import { useState } from "react";
import { useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Card } from "@/shared/components/card";
import { Icon } from "@/shared/components/icon";
import { SegmentedControl } from "@/shared/components/segmented-control";
import { Text } from "@/shared/components/text";

import type { ActivityFormValues } from "./activity-form-types";

const toleranceOptions = [0, 5, 10, 15];

export function MoreOptions() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const tolerance = useController<ActivityFormValues, "toleranceMinutes">({ name: "toleranceMinutes" });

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
            <Text variant="body">{t("activityForm.tolerance")}</Text>
            <Text variant="small" color="text-muted">
              {t("activityForm.toleranceHint")}
            </Text>
          </View>
          <SegmentedControl
            options={toleranceOptions.map((minutes) => ({
              value: minutes,
              label: t("activityForm.minutes", { count: minutes }),
            }))}
            value={tolerance.field.value}
            onChange={tolerance.field.onChange}
          />
        </Card>
      )}
    </View>
  );
}
