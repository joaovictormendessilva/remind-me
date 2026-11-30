import { zodResolver } from "@hookform/resolvers/zod";
import { useRef } from "react";
import { FieldErrors, FormProvider, useController, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LayoutChangeEvent, ScrollViewInstance, View } from "react-native";

import { Button } from "@/shared/components/button";
import { Chip } from "@/shared/components/chip";
import { Screen } from "@/shared/components/screen";
import { Text } from "@/shared/components/text";
import { TextField } from "@/shared/components/text-field";

import type { NewActivityParams } from "../activity-types";
import { useRoutineMemory } from "../routine-memory-provider";
import { activityFormSchema } from "./activity-form-schema";
import type { ActivityFormValues } from "./activity-form-types";
import { FieldError } from "./field-error";
import { FormSection } from "./form-section";
import { MoreOptions } from "./more-options";
import { RepetitionField } from "./repetition-field";
import { TimingField } from "./timing-field";
import { scheduleRules } from "../schedule/schedule-rules";

const nameMaxLength = 60;
const scrollMarginTop = 12;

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

const sectionFields = {
  name: ["name"],
  category: ["categoryId"],
  when: ["timingKind", "time", "period"],
  repetition: ["repeatKind", "date", "weekdays", "startOn", "endOn"],
} as const satisfies Record<string, (keyof ActivityFormValues)[]>;

type SectionName = keyof typeof sectionFields;

const sectionOrder = Object.keys(sectionFields) as SectionName[];

type ActivityFormProps = {
  title: string;
  onCancel: () => void;
  onSave: (params: NewActivityParams) => void;
};

export function ActivityForm({ title, onCancel, onSave }: ActivityFormProps) {
  const { t } = useTranslation();
  const { categories, dayEnd } = useRoutineMemory();
  const form = useForm<ActivityFormValues, unknown, NewActivityParams>({
    defaultValues: emptyValues,
    resolver: zodResolver(activityFormSchema),
  });
  const name = useController({ control: form.control, name: "name" });
  const categoryId = useController({ control: form.control, name: "categoryId" });
  const timingKind = useWatch({ control: form.control, name: "timingKind" });
  const today = scheduleRules.toAppDay({ moment: new Date(), dayEnd });
  const scrollView = useRef<ScrollViewInstance>(null);
  const sectionsTop = useRef(0);
  const sectionTops = useRef<Partial<Record<SectionName, number>>>({});

  const scrollToFirstError = (errors: FieldErrors<ActivityFormValues>) => {
    const section = sectionOrder.find((item) => sectionFields[item].some((field) => errors[field]));
    const sectionTop = section ? sectionTops.current[section] : undefined;

    if (sectionTop === undefined) {
      return;
    }

    scrollView.current?.scrollTo({ y: sectionsTop.current + sectionTop - scrollMarginTop, animated: true });
  };

  const saveSectionTop = (section: SectionName, event: LayoutChangeEvent) => {
    sectionTops.current[section] = event.nativeEvent.layout.y;
  };

  return (
    <FormProvider {...form}>
      <Screen scrollRef={scrollView}>
        <View className="flex-row items-center justify-between px-2 py-2">
          <Button label={t("activityForm.cancel")} variant="plain" onPress={onCancel} />
          <Text variant="body-strong">{title}</Text>
          <Button
            label={t("activityForm.save")}
            variant="plain"
            onPress={() => form.handleSubmit(onSave, scrollToFirstError)()}
          />
        </View>

        <View
          className="gap-4 px-5 pb-8 pt-2"
          onLayout={(event) => {
            sectionsTop.current = event.nativeEvent.layout.y;
          }}
        >
          <FormSection label={t("activityForm.name")}
            onLayout={(event) => saveSectionTop("name", event)}>
            <TextField
              value={name.field.value}
              onChangeText={name.field.onChange}
              onBlur={name.field.onBlur}
              placeholder={t("activityForm.namePlaceholder")}
              accessibilityLabel={t("activityForm.name")}
              maxLength={nameMaxLength}
            />
            <FieldError field="name" />
          </FormSection>

          <FormSection label={t("activityForm.category")}
            onLayout={(event) => saveSectionTop("category", event)}>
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
            <FieldError field="categoryId" />
          </FormSection>

          <FormSection label={t("activityForm.when")}
            onLayout={(event) => saveSectionTop("when", event)}>
            <TimingField />
          </FormSection>

          <FormSection label={t("activityForm.repetition")}
            onLayout={(event) => saveSectionTop("repetition", event)}>
            <RepetitionField today={today} />
          </FormSection>

          {timingKind === "time" && <MoreOptions />}
        </View>
      </Screen>
    </FormProvider>
  );
}
