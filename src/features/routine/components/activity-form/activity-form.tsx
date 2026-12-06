import { zodResolver } from "@hookform/resolvers/zod";
import { useRef } from "react";
import { FieldErrors, FormProvider, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LayoutChangeEvent, Pressable, ScrollViewInstance, View } from "react-native";

import { Button } from "@/shared/components/button";
import { Icon } from "@/shared/components/icon";
import { Screen } from "@/shared/components/screen";
import { Text } from "@/shared/components/text";

import type { ActivityFormValues } from "./activity-form-types";
import { activityFormSchema } from "./activity-form-validation";
import { CategoryField } from "./category-field";
import { FormHero } from "./form-hero";
import { FormSection } from "./form-section";
import { MoreOptions } from "./more-options";
import { NameField } from "./name-field";
import { RepetitionField } from "./repetition-field";
import { TimingField } from "./timing-field";
import type { NewActivityParams } from "../../model/activities/activity-types";
import { scheduleRules } from "../../model/schedule/schedule-rules";
import { defaultSettings } from "../../model/settings/settings-constants";
import { useSettings } from "../../model/settings/use-settings";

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
  const { data: settings = defaultSettings } = useSettings();
  const { dayEnd } = settings;
  const today = scheduleRules.toAppDay({ moment: new Date(), dayEnd });
  const form = useForm<ActivityFormValues, unknown, NewActivityParams>({
    defaultValues: { ...emptyValues, startOn: today },
    resolver: zodResolver(activityFormSchema),
  });
  const timingKind = useWatch({ control: form.control, name: "timingKind" });
  const scrollView = useRef<ScrollViewInstance>(null);
  const sectionsTop = useRef(0);
  const sectionTops = useRef<Partial<Record<SectionName, number>>>({});

  const scrollToFirstError = (errors: FieldErrors<ActivityFormValues>) => {
    const section = sectionOrder.find((item) => sectionFields[item].some((field) => errors[field]));
    const sectionTop = section ? sectionTops.current[section] : undefined;

    if (sectionTop === undefined) {
      return;
    }

    scrollView.current?.scrollTo({ y: Math.max(0, sectionsTop.current + sectionTop - scrollMarginTop), animated: true });
  };

  const saveSectionTop = (section: SectionName, event: LayoutChangeEvent) => {
    sectionTops.current[section] = event.nativeEvent.layout.y;
  };

  const save = () => form.handleSubmit(onSave, scrollToFirstError)();

  return (
    <FormProvider {...form}>
      <Screen
        scrollRef={scrollView}
        footer={<Button label={t("activityForm.saveActivity")} size="lg" onPress={save} />}
      >
        <View className="flex-row items-center px-5 pt-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("activityForm.cancel")}
            onPress={onCancel}
            className="size-11 items-center justify-center rounded-full bg-surface shadow-card active:opacity-70 dark:shadow-none"
          >
            <Icon name="x" size="md" />
          </Pressable>
          <View className="flex-1 items-center">
            <Text variant="body-strong">{title}</Text>
          </View>
          <View className="size-11" />
        </View>

        <FormHero />

        <View
          className="gap-4 px-5 pb-6"
          onLayout={(event) => {
            sectionsTop.current = event.nativeEvent.layout.y;
          }}
        >
          <View onLayout={(event) => saveSectionTop("name", event)}>
            <FormSection label={t("activityForm.name")}>
              <NameField />
            </FormSection>
          </View>

          <View onLayout={(event) => saveSectionTop("category", event)}>
            <FormSection label={t("activityForm.category")}>
              <CategoryField />
            </FormSection>
          </View>

          <View onLayout={(event) => saveSectionTop("when", event)}>
            <FormSection label={t("activityForm.when")}>
              <TimingField />
            </FormSection>
          </View>

          <View onLayout={(event) => saveSectionTop("repetition", event)}>
            <FormSection label={t("activityForm.repetition")}>
              <RepetitionField today={today} />
            </FormSection>
          </View>

          {timingKind === "time" && <MoreOptions />}
        </View>
      </Screen>
    </FormProvider>
  );
}
