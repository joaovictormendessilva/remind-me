import { useState } from "react";
import { useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Card } from "@/shared/components/card";
import { Chip } from "@/shared/components/chip";
import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";

import type { ActivityFormValues } from "./activity-form-types";

const toleranceOptions = [0, 5, 10, 15];

export function MoreOptions() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const tolerance = useController<ActivityFormValues, "toleranceMinutes">({ name: "toleranceMinutes" });

  return (
    <Card>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        className="-mx-2 min-h-11 flex-row items-center justify-between rounded-md px-2 active:bg-accent-soft"
      >
        <Text variant="small-strong" color="text-muted">
          {t("activityForm.moreOptions")}
        </Text>
        <Icon name={open ? "chevron-up" : "chevron-down"} size="sm" color="text-muted" />
      </Pressable>

      {open && (
        <View className="gap-3">
          <View className="gap-1">
            <Text variant="body">{t("activityForm.tolerance")}</Text>
            <Text variant="small" color="text-muted">
              {t("activityForm.toleranceHint")}
            </Text>
          </View>
          <View className="flex-row flex-wrap gap-2">
            {toleranceOptions.map((minutes) => (
              <Chip
                key={minutes}
                label={t("activityForm.minutes", { count: minutes })}
                selected={tolerance.field.value === minutes}
                onPress={() => tolerance.field.onChange(minutes)}
              />
            ))}
          </View>
        </View>
      )}
    </Card>
  );
}
