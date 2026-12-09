import { useFormState } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { ErrorText } from "@/shared/components/error-text";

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

  return <ErrorText message={t(`activityForm.errors.${error}`)} />;
}
