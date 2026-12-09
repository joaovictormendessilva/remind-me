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
import { CategoryTile } from "../category-tile";

type FirstUnusedParams<T> = {
  options: readonly T[];
  used: T[];
};

const firstUnused = <T,>({ options, used }: FirstUnusedParams<T>) =>
  options.find((option) => !used.includes(option)) ?? options[0];

export type CategorySheetHandle = {
  open: () => void;
};

type CategorySheetProps = {
  ref?: Ref<CategorySheetHandle>;
  onCreated: (category: Category) => void;
};

export function CategorySheet({ ref, onCreated }: CategorySheetProps) {
  const { t } = useTranslation();
  const { data: categories = [] } = useCategories();
  const createCategory = useCreateCategory();
  const sheet = useRef<SheetHandle>(null);
  const [name, setName] = useState("");
  const [color, setColor] = useState<CategoryColor>(categoryColors[0]);
  const [icon, setIcon] = useState<IconName>(categoryIcons[0]);
  const [isClosing, setIsClosing] = useState(false);
  const [triedSave, setTriedSave] = useState(false);

  useImperativeHandle(ref, () => ({
    open: () => {
      setName("");
      setTriedSave(false);
      setColor(firstUnused({ options: categoryColors, used: categories.map((category) => category.color) }));
      setIcon(firstUnused({ options: categoryIcons, used: categories.map((category) => category.icon) }));
      setIsClosing(false);
      createCategory.reset();
      sheet.current?.open();
    },
  }));

  const isNameMissing = name.trim().length === 0;

  const save = () => {
    setTriedSave(true);
    if (isNameMissing || createCategory.isPending || isClosing) return;

    createCategory.mutate(
      { name, color, icon },
      {
        onSuccess: (category) => {
          setIsClosing(true);
          onCreated(category);
          sheet.current?.close();
        },
      },
    );
  };

  return (
    <Sheet ref={sheet} title={t("categorySheet.newTitle")}>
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

      {createCategory.isError && <ErrorText message={t("categorySheet.saveError")} />}

      <Button label={t("categorySheet.save")} size="lg" onPress={save} />
    </Sheet>
  );
}
