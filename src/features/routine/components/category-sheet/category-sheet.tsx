import { Ref, useImperativeHandle, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@/shared/components/button";
import { ErrorText } from "@/shared/components/error-text";
import type { IconName } from "@/shared/components/icon";
import { Sheet, SheetHandle } from "@/shared/components/sheet";
import { Text } from "@/shared/components/text";
import { TextField } from "@/shared/components/text-field";

import { ColorPicker } from "./color-picker";
import { IconPicker } from "./icon-picker";
import { MoveToStep } from "./move-to-step";
import { RemoveStep } from "./remove-step";

import { activityRules } from "../../model/activities/activity-rules";
import { useActivities } from "../../model/activities/use-activities";
import { categoryColors, categoryIcons, categoryNameMaxLength } from "../../model/categories/category-constants";
import type { Category, CategoryColor } from "../../model/categories/category-types";
import { useCategories } from "../../model/categories/use-categories";
import { useCreateCategory } from "../../model/categories/use-create-category";
import { useRemoveCategory } from "../../model/categories/use-remove-category";
import { useUpdateCategory } from "../../model/categories/use-update-category";
import { CategoryTile } from "../category-tile";

type FirstUnusedParams<T> = {
  options: readonly T[];
  used: T[];
};

const firstUnused = <T,>({ options, used }: FirstUnusedParams<T>) =>
  options.find((option) => !used.includes(option)) ?? options[0];

type SheetStep = "edit" | "remove" | "moveTo";

type MoveTarget = {
  category: Category | null;
};

type OpenCategorySheetParams = {
  category?: Category;
};

export type RemovedCategoryParams = MoveTarget & {
  removed: Category;
  activityCount: number;
};

export type CategorySheetHandle = {
  open: (params?: OpenCategorySheetParams) => void;
};

type CategorySheetProps = {
  ref?: Ref<CategorySheetHandle>;
  onSaved?: (category: Category) => void;
  onRemoved?: (params: RemovedCategoryParams) => void;
};

export function CategorySheet({ ref, onSaved, onRemoved }: CategorySheetProps) {
  const { t } = useTranslation();
  const { data: categories = [] } = useCategories();
  const { data: activities = [] } = useActivities();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const removeCategory = useRemoveCategory();
  const sheet = useRef<SheetHandle>(null);
  const [step, setStep] = useState<SheetStep>("edit");
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [color, setColor] = useState<CategoryColor>(categoryColors[0]);
  const [icon, setIcon] = useState<IconName>(categoryIcons[0]);
  const [moveTarget, setMoveTarget] = useState<MoveTarget | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [triedSave, setTriedSave] = useState(false);

  useImperativeHandle(ref, () => ({
    open: ({ category } = {}) => {
      setStep("edit");
      setEditing(category ?? null);
      setName(category?.name ?? "");
      setColor(category?.color ?? firstUnused({ options: categoryColors, used: categories.map((item) => item.color) }));
      setIcon(category?.icon ?? firstUnused({ options: categoryIcons, used: categories.map((item) => item.icon) }));
      setMoveTarget(null);
      setTriedSave(false);
      setIsClosing(false);
      createCategory.reset();
      updateCategory.reset();
      removeCategory.reset();
      sheet.current?.open();
    },
  }));

  const isNameMissing = name.trim().length === 0;
  const isSaving = createCategory.isPending || updateCategory.isPending;
  const hasSaveError = createCategory.isError || updateCategory.isError;
  const activityCount = editing ? activityRules.countInCategory({ activities, categoryId: editing.id }) : 0;
  const needsTarget = activityCount > 0 && !moveTarget;

  const closeWith = (category: Category) => {
    setIsClosing(true);
    onSaved?.(category);
    sheet.current?.close();
  };

  const save = () => {
    setTriedSave(true);
    if (isNameMissing || isSaving || isClosing) return;

    if (editing) {
      updateCategory.mutate({ ...editing, name, color, icon }, { onSuccess: closeWith });
      return;
    }

    createCategory.mutate({ name, color, icon }, { onSuccess: closeWith });
  };

  const remove = () => {
    if (!editing || removeCategory.isPending || isClosing) return;
    if (needsTarget) return;

    const category = moveTarget?.category ?? null;

    removeCategory.mutate(
      { id: editing.id, moveToId: category?.id ?? null },
      {
        onSuccess: () => {
          setIsClosing(true);
          onRemoved?.({ removed: editing, activityCount, category });
          sheet.current?.close();
        },
      },
    );
  };

  const chooseTarget = (category: Category | null) => {
    setMoveTarget({ category });
    setStep("remove");
  };

  return (
    <Sheet
      ref={sheet}
      title={step === "edit" ? t(editing ? "categorySheet.editTitle" : "categorySheet.newTitle") : undefined}
    >
      {step === "remove" && editing && (
        <RemoveStep
          category={editing}
          activityCount={activityCount}
          targetName={moveTarget ? (moveTarget.category?.name ?? t("categorySheet.noCategory")) : undefined}
          disabled={removeCategory.isPending || isClosing}
          canRemove={!needsTarget}
          hasError={removeCategory.isError}
          onBack={() => setStep("edit")}
          onChooseTarget={() => setStep("moveTo")}
          onRemove={remove}
        />
      )}
      {step === "moveTo" && editing && (
        <MoveToStep
          categories={categories.filter((category) => category.id !== editing.id)}
          onBack={() => setStep("remove")}
          onChoose={chooseTarget}
        />
      )}
      {step === "edit" && (
        <>
          <View className="gap-2">
            <View className="flex-row items-center gap-3">
              <CategoryTile category={{ id: "preview", name, color, icon }} />
              <View className="flex-1">
                <TextField
                  value={name}
                  onChangeText={setName}
                  placeholder={t("categorySheet.namePlaceholder")}
                  accessibilityLabel={t("categorySheet.name")}
                  maxLength={categoryNameMaxLength}
                />
              </View>
            </View>
            {triedSave && isNameMissing && <ErrorText message={t("categorySheet.nameRequired")} />}
          </View>

          <View className="gap-1">
            <Text variant="small-strong" color="text-muted">
              {t("categorySheet.color")}
            </Text>
            <ColorPicker value={color} onChange={setColor} />
          </View>

          <View className="gap-2">
            <Text variant="small-strong" color="text-muted">
              {t("categorySheet.icon")}
            </Text>
            <IconPicker value={icon} color={color} onChange={setIcon} />
          </View>

          {hasSaveError && <ErrorText message={t("categorySheet.saveError")} />}

          <Button label={t("categorySheet.save")} size="lg" onPress={save} />

          {editing && (
            <Button
              label={t("categorySheet.remove")}
              variant="danger-plain"
              size="lg"
              icon="trash-2"
              onPress={() => setStep("remove")}
            />
          )}
        </>
      )}
    </Sheet>
  );
}
