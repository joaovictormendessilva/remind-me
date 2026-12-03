import { useController, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { TextField } from "@/shared/components/text-field";

import type { ActivityFormValues } from "./activity-form-types";
import { FieldError } from "./field-error";

const nameMaxLength = 60;

export function NameField() {
  const { t } = useTranslation();
  const { control } = useFormContext<ActivityFormValues>();
  const name = useController({ control, name: "name" });

  return (
    <>
      <TextField
        value={name.field.value}
        onChangeText={name.field.onChange}
        onBlur={name.field.onBlur}
        placeholder={t("activityForm.namePlaceholder")}
        accessibilityLabel={t("activityForm.name")}
        maxLength={nameMaxLength}
      />
      <FieldError field="name" />
    </>
  );
}
