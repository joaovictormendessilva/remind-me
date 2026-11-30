import { PropsWithChildren } from "react";
import { useFormState } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LayoutChangeEvent, View } from "react-native";

import { Card } from "@/shared/components/card";
import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";

import type { ActivityFormError } from "./activity-form-schema";
import type { ActivityFormValues } from "./activity-form-types";

type FormSectionProps = PropsWithChildren<{
  label: string;
  fields: readonly (keyof ActivityFormValues)[];
  onLayout?: (event: LayoutChangeEvent) => void;
}>;

export function FormSection({ label, fields, onLayout, children }: FormSectionProps) {
  const { t } = useTranslation();
  const { errors } = useFormState<ActivityFormValues>({ name: fields });
  const firstError = fields.map((field) => errors[field]?.message).find(Boolean) as ActivityFormError | undefined;

  return (
    <View onLayout={onLayout}>
      <Card>
        <Text variant="small-strong" color="text-muted">
          {label}
        </Text>
        {children}
        {firstError && (
          <View accessibilityLiveRegion="polite" className="flex-row items-center gap-1.5">
            <Icon name="circle-alert" size="sm" color="accent-ink" />
            <Text variant="small-strong" color="accent-ink">
              {t(`activityForm.errors.${firstError}`)}
            </Text>
          </View>
        )}
      </Card>
    </View>
  );
}
