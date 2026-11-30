import { PropsWithChildren, useState } from "react";
import { FormProvider, useController, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { Chip } from "@/shared/components/chip";
import { Icon } from "@/shared/components/icon";
import { Screen } from "@/shared/components/screen";
import { Text } from "@/shared/components/text";
import { TextField } from "@/shared/components/text-field";

import { useRoutineMemory } from "../routine-memory-provider";
import type { ActivityFormValues } from "./activity-form-types";
import { RepeatField } from "./repeat-field";
import { TimingField } from "./timing-field";
import { scheduleRules } from "../schedule/schedule-rules";

const nameMaxLength = 60;
const toleranceOptions = [0, 5, 10, 15];

const emptyValues: ActivityFormValues = {
  name: "",
  categoryId: null,
  timingKind: null,
  time: null,
  period: null,
  toleranceMinutes: 15,
  repeatKind: null,
  date: null,
  weekdays: [],
  startOn: null,
  endOn: null,
};

type ActivityFormProps = {
  title: string;
  onCancel: () => void;
};

export function ActivityForm({ title, onCancel }: ActivityFormProps) {
  const { t } = useTranslation();
  const { categories, dayEnd } = useRoutineMemory();
  const form = useForm<ActivityFormValues>({ defaultValues: emptyValues });
  const name = useController({ control: form.control, name: "name" });
  const categoryId = useController({ control: form.control, name: "categoryId" });
  const timingKind = useWatch({ control: form.control, name: "timingKind" });
  const today = scheduleRules.toAppDay({ moment: new Date(), dayEnd });

  return (
    <FormProvider {...form}>
      <Screen>
        <View className="flex-row items-center justify-between px-2 py-2">
          <Button label={t("activityForm.cancel")} variant="plain" onPress={onCancel} />
          <Text variant="body-strong">{title}</Text>
          <Button label={t("activityForm.save")} variant="plain" disabled onPress={() => {}} />
        </View>

        <View className="gap-4 px-5 pb-8 pt-2">
          <FormSection label={t("activityForm.name")}>
            <TextField
              value={name.field.value}
              onChangeText={name.field.onChange}
              onBlur={name.field.onBlur}
              placeholder={t("activityForm.namePlaceholder")}
              accessibilityLabel={t("activityForm.name")}
              maxLength={nameMaxLength}
            />
          </FormSection>

          <FormSection label={t("activityForm.category")}>
            <View className="flex-row flex-wrap gap-2">
              {categories.map((category) => (
                <Chip
                  key={category.id}
                  label={category.name}
                  icon={category.icon}
                  selected={categoryId.field.value === category.id}
                  onPress={() => categoryId.field.onChange(category.id)}
                />
              ))}
            </View>
          </FormSection>

          <FormSection label={t("activityForm.when")}>
            <TimingField />
          </FormSection>

          <FormSection label={t("activityForm.repetition")}>
            <RepeatField today={today} />
          </FormSection>

          {timingKind === "time" && <MoreOptions />}
        </View>
      </Screen>
    </FormProvider>
  );
}

type FormSectionProps = PropsWithChildren<{ label: string }>;

function FormSection({ label, children }: FormSectionProps) {
  return (
    <Card>
      <Text variant="small-strong" color="text-muted">
        {label}
      </Text>
      {children}
    </Card>
  );
}

function MoreOptions() {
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
