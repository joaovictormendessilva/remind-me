import { useTranslation } from "react-i18next";

import { Button } from "@/shared/components/button";
import { ErrorText } from "@/shared/components/error-text";
import { ListRow } from "@/shared/components/list-row";
import { StepHeader } from "@/shared/components/step-header";
import { Text } from "@/shared/components/text";

import type { Category } from "../../model/categories/category-types";

type RemoveStepProps = {
  category: Category;
  activityCount: number;
  targetName?: string;
  disabled: boolean;
  canRemove: boolean;
  hasError: boolean;
  onBack: () => void;
  onChooseTarget: () => void;
  onRemove: () => void;
};

export function RemoveStep({
  category,
  activityCount,
  targetName,
  disabled,
  canRemove,
  hasError,
  onBack,
  onChooseTarget,
  onRemove,
}: RemoveStepProps) {
  const { t } = useTranslation();
  const isUsed = activityCount > 0;

  return (
    <>
      <StepHeader title={t("categorySheet.removeTitle", { name: category.name })} onBack={onBack} />
      <Text variant="body" color="text-muted">
        {isUsed ? t("categorySheet.usedBy", { count: activityCount }) : t("categorySheet.notUsed")}
      </Text>
      {isUsed && (
        <ListRow
          title={t("categorySheet.moveTo")}
          value={targetName ?? t("categorySheet.choose")}
          disabled={disabled}
          onPress={onChooseTarget}
        />
      )}
      {hasError && <ErrorText message={t("categorySheet.removeError")} />}
      <Button
        label={t("categorySheet.confirmRemove")}
        variant="danger"
        size="lg"
        disabled={disabled || !canRemove}
        onPress={onRemove}
      />
    </>
  );
}
