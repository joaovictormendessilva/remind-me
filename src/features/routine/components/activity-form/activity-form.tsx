import { zodResolver } from "@hookform/resolvers/zod";
import { usePreventRemove } from "expo-router";
import { ReactNode, useRef, useState } from "react";
import { FieldErrors, FormProvider, useForm, useFormState, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LayoutChangeEvent, Pressable, ScrollViewInstance, View } from "react-native";

import { Button } from "@/shared/components/button";
import { ConfirmDialog } from "@/shared/components/confirm-dialog";
import { Icon } from "@/shared/components/icon";
import { Screen } from "@/shared/components/screen";
import { SectionCard } from "@/shared/components/section-card";
import { Text } from "@/shared/components/text";

import type { ActivityFormValues } from "./activity-form-types";
import { activityFormSchema } from "./activity-form-validation";
import { emptyValues } from "./activity-form-values";
import { CategoryField } from "./category-field";
import { FormHero } from "./form-hero";
import { MoreOptions } from "./more-options";
import { NameField } from "./name-field";
import { RepetitionField } from "./repetition-field";
import { TimingField } from "./timing-field";

import type { NewActivityParams } from "../../model/activities/activity-types";
import { scheduleRules } from "../../model/schedule/schedule-rules";
import { defaultSettings } from "../../model/settings/settings-constants";
import { useSettings } from "../../model/settings/use-settings";

const scrollMarginTop = 12;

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
  initialValues?: ActivityFormValues;
  isEditing?: boolean;
  notice?: ReactNode;
  onCancel: () => void;
  onSave: (params: NewActivityParams) => void;
};

export function ActivityForm({ title, initialValues, isEditing = false, notice, onCancel, onSave }: ActivityFormProps) {
  const { t } = useTranslation();
  const { data: settings = defaultSettings } = useSettings();
  const { dayEnd } = settings;
  const today = scheduleRules.toAppDay({ moment: new Date(), dayEnd });
  const form = useForm<ActivityFormValues, unknown, NewActivityParams>({
    defaultValues: initialValues ?? { ...emptyValues, startOn: today },
    resolver: zodResolver(activityFormSchema),
  });
  const timingKind = useWatch({ control: form.control, name: "timingKind" });
  const scrollView = useRef<ScrollViewInstance>(null);
  const sectionsTop = useRef(0);
  const sectionTops = useRef<Partial<Record<SectionName, number>>>({});
  const { isDirty, isSubmitSuccessful } = useFormState({ control: form.control });
  const [isAskingToDiscard, setIsAskingToDiscard] = useState(false);
  const [isDiscarding, setIsDiscarding] = useState(false);
  const leave = useRef(() => {});
  const hasDiscarded = useRef(false);

  usePreventRemove(isDirty && !isSubmitSuccessful && !isDiscarding, ({ repeat }) => {
    if (hasDiscarded.current) {
      repeat();
      return;
    }
    leave.current = repeat;
    setIsAskingToDiscard(true);
  });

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

  const discard = () => {
    hasDiscarded.current = true;
    setIsDiscarding(true);
    setIsAskingToDiscard(false);
    leave.current();
  };

  return (
    <FormProvider {...form}>
      <Screen
        scrollRef={scrollView}
        footer={<Button label={isEditing ? t("activityForm.saveChanges") : t("activityForm.saveActivity")} size="lg" onPress={save} />}
      >
        <View className="flex-row items-center">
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

        {notice && <View className="pb-4">{notice}</View>}

        <View
          className="gap-4"
          onLayout={(event) => {
            sectionsTop.current = event.nativeEvent.layout.y;
          }}
        >
          <View onLayout={(event) => saveSectionTop("name", event)}>
            <SectionCard label={t("activityForm.name")}>
              <NameField />
            </SectionCard>
          </View>

          <View onLayout={(event) => saveSectionTop("category", event)}>
            <SectionCard label={t("activityForm.category")}>
              <CategoryField />
            </SectionCard>
          </View>

          <View onLayout={(event) => saveSectionTop("when", event)}>
            <SectionCard label={t("activityForm.when")}>
              <TimingField />
            </SectionCard>
          </View>

          <View onLayout={(event) => saveSectionTop("repetition", event)}>
            <SectionCard label={t("activityForm.repetition")}>
              <RepetitionField today={today} isEditing={isEditing} />
            </SectionCard>
          </View>

          {timingKind === "time" && <MoreOptions />}
        </View>
      </Screen>
      <ConfirmDialog
        visible={isAskingToDiscard}
        icon="trash-2"
        title={t("activityForm.discardTitle")}
        message={t("activityForm.discardMessage")}
        cancelLabel={t("activityForm.keepEditing")}
        confirmLabel={t("activityForm.discard")}
        onCancel={() => setIsAskingToDiscard(false)}
        onConfirm={discard}
      />
    </FormProvider>
  );
}
