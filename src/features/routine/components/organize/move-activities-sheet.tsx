import { Ref, useImperativeHandle, useRef } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Divider } from "@/shared/components/divider";
import { Icon } from "@/shared/components/icon";
import { ListRow } from "@/shared/components/list-row";
import { Sheet, SheetHandle } from "@/shared/components/sheet";

import type { Category } from "../../model/categories/category-types";
import { CategoryOptions } from "../category-options";

type MoveActivitiesSheetProps = {
  ref?: Ref<SheetHandle>;
  activityCount: number;
  categories: Category[];
  onChoose: (category: Category) => void;
  onNewCategory: () => void;
};

export function MoveActivitiesSheet({ ref, activityCount, categories, onChoose, onNewCategory }: MoveActivitiesSheetProps) {
  const { t } = useTranslation();
  const sheet = useRef<SheetHandle>(null);
  const runAfterClose = useRef<(() => void) | null>(null);

  useImperativeHandle(ref, () => ({
    open: () => {
      runAfterClose.current = null;
      sheet.current?.open();
    },
    close: () => sheet.current?.close(),
  }));

  const closeThen = (action: () => void) => {
    if (runAfterClose.current) return;

    runAfterClose.current = action;
    sheet.current?.close();
  };

  return (
    <Sheet ref={sheet} title={t("organize.moveTo", { count: activityCount })} onClose={() => runAfterClose.current?.()}>
      <View>
        <CategoryOptions categories={categories} onChoose={(category) => closeThen(() => onChoose(category))} />
        {categories.length > 0 && <Divider />}
        <ListRow
          leading={
            <View className="size-10 items-center justify-center">
              <Icon name="plus" size="md" color="accent-ink" />
            </View>
          }
          title={t("categorySheet.newTitle")}
          hasChevron={false}
          onPress={() => closeThen(onNewCategory)}
        />
      </View>
    </Sheet>
  );
}
