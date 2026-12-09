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
import { categoryColors, categoryIcons, categoryNameMaxLength } from "../../model/categories/category-constants";
import type { Category, CategoryColor } from "../../model/categories/category-types";
import { useCategories } from "../../model/categories/use-categories";
import { useCreateCategory } from "../../model/categories/use-create-category";
import { useUpdateCategory } from "../../model/categories/use-update-category";
import { CategoryTile } from "../category-tile";

type FirstUnusedParams<T> = {
  options: readonly T[];
  used: T[];
};

const firstUnused = <T,>({ options, used }: FirstUnusedParams<T>) =>
  options.find((option) => !used.includes(option)) ?? options[0];

type OpenCategorySheetParams = {
  category?: Category;
};

export type CategorySheetHandle = {
  open: (params?: OpenCategorySheetParams) => void;
};

type CategorySheetProps = {
  ref?: Ref<CategorySheetHandle>;
  onSaved?: (category: Category) => void;
};

export function CategorySheet({ ref, onSaved }: CategorySheetProps) {
  const { t } = useTranslation();
  const { data: categories = [] } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const sheet = useRef<SheetHandle>(null);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [color, setColor] = useState<CategoryColor>(categoryColors[0]);
  const [icon, setIcon] = useState<IconName>(categoryIcons[0]);
  const [isClosing, setIsClosing] = useState(false);
  const [triedSave, setTriedSave] = useState(false);

  useImperativeHandle(ref, () => ({
    open: ({ category } = {}) => {
      setEditing(category ?? null);
      setName(category?.name ?? "");
      setColor(category?.color ?? firstUnused({ options: categoryColors, used: categories.map((item) => item.color) }));
      setIcon(category?.icon ?? firstUnused({ options: categoryIcons, used: categories.map((item) => item.icon) }));
      setTriedSave(false);
      setIsClosing(false);
      createCategory.reset();
      updateCategory.reset();
      sheet.current?.open();
    },
  }));

  const isNameMissing = name.trim().length === 0;
  const isSaving = createCategory.isPending || updateCategory.isPending;
  const hasSaveError = createCategory.isError || updateCategory.isError;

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

  return (
    <Sheet ref={sheet} title={t(editing ? "categorySheet.editTitle" : "categorySheet.newTitle")}>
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
    </Sheet>
  );
}
