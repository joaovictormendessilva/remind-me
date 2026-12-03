import { useFormState } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";

import type { ActivityFormValues } from "./activity-form-types";
import type { ActivityFormError } from "./activity-form-validation";

type FieldErrorProps = {
  field: keyof ActivityFormValues;
};

export function FieldError({ field }: FieldErrorProps) {
  const { t } = useTranslation();
  const { errors } = useFormState<ActivityFormValues>({ name: field });
  const error = errors[field]?.message as ActivityFormError | undefined;

  if (!error) {
    return null;
  }

  return (
    <View accessibilityLiveRegion="polite" className="flex-row items-center gap-1.5">
      <Icon name="circle-alert" size="sm" color="danger" />
      <Text variant="small-strong" color="danger">
        {t(`activityForm.errors.${error}`)}
      </Text>
    </View>
  );
}
