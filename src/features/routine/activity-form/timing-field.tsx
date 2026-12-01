import { useController, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { SegmentedControl } from "@/shared/components/segmented-control";

import type { Period } from "../routine-types";
import type { ActivityFormValues } from "./activity-form-types";
import { FieldError } from "./field-error";
import { TimeField } from "./time-field";

const periods: Period[] = ["morning", "afternoon", "evening"];

export function TimingField() {
  const { t } = useTranslation();
  const { control } = useFormContext<ActivityFormValues>();
  const timingKind = useController({ control, name: "timingKind" });
  const period = useController({ control, name: "period" });

  return (
    <>
      <SegmentedControl
        options={[
          { value: "time", label: t("activityForm.atTime") },
          { value: "period", label: t("activityForm.inPeriod") },
        ]}
        value={timingKind.field.value}
        onChange={timingKind.field.onChange}
      />
      <FieldError field="timingKind" />

      {timingKind.field.value === "time" && <TimeField />}

      {timingKind.field.value === "period" && (
        <>
          <SegmentedControl
            options={periods.map((item) => ({ value: item, label: t(`periods.${item}`) }))}
            value={period.field.value}
            onChange={period.field.onChange}
          />
          <FieldError field="period" />
        </>
      )}
    </>
  );
}
