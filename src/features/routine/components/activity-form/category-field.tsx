import { useRef, useState } from "react";
import { useController, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";

import type { ActivityFormValues } from "./activity-form-types";
import { FieldError } from "./field-error";
import { useCategories } from "../../model/categories/use-categories";
import { CategorySheet, CategorySheetHandle } from "../category-sheet/category-sheet";
import { CategoryTile } from "../category-tile";

const cardPadding = 16;

type CountPagesParams = {
  viewWidth: number;
  contentWidth: number;
};

const countPages = ({ viewWidth, contentWidth }: CountPagesParams) =>
  viewWidth > 0 && contentWidth > viewWidth + 1 ? Math.ceil(contentWidth / viewWidth) : 1;

export function CategoryField() {
  const { t } = useTranslation();
  const { data: categories = [] } = useCategories();
  const { control } = useFormContext<ActivityFormValues>();
  const categoryId = useController({ control, name: "categoryId" });
  const categorySheet = useRef<CategorySheetHandle>(null);
  const [viewWidth, setViewWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [scrollX, setScrollX] = useState(0);
  const pageCount = countPages({ viewWidth, contentWidth });
  const maxScroll = Math.max(1, contentWidth - viewWidth);
  const currentPage = Math.round((scrollX / maxScroll) * (pageCount - 1));

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        className="-mx-4"
        contentContainerStyle={{ gap: 8, paddingHorizontal: cardPadding }}
        scrollEventThrottle={32}
        onLayout={(event) => setViewWidth(event.nativeEvent.layout.width)}
        onContentSizeChange={(width) => setContentWidth(width)}
        onScroll={(event) => setScrollX(event.nativeEvent.contentOffset.x)}
      >
        {categories.map((category) => {
          const selected = categoryId.field.value === category.id;

          return (
            <Pressable
              key={category.id}
              accessibilityRole="radio"
              accessibilityLabel={category.name}
              accessibilityState={{ selected }}
              onPress={() => categoryId.field.onChange(category.id)}
              className="w-16 items-center gap-1.5 active:opacity-70"
            >
              <CategoryTile category={category} selected={selected} />
              <Text variant="caption" color={selected ? "text" : "text-muted"} numberOfLines={1}>
                {category.name}
              </Text>
            </Pressable>
          );
        })}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("categorySheet.newTitle")}
          onPress={() => categorySheet.current?.open()}
          className="w-16 items-center gap-1.5"
        >
          {({ pressed }) => (
            <>
              <View
                className={`size-13 items-center justify-center rounded-lg border-[1.5px] border-dashed border-accent ${pressed ? "bg-pressed" : "bg-accent-soft"}`}
              >
                <Icon name="plus" size="lg" color="accent" />
              </View>
              <Text variant="caption" color="accent-ink" numberOfLines={1}>
                {t("activityForm.newCategory")}
              </Text>
            </>
          )}
        </Pressable>
      </ScrollView>
      {pageCount > 1 && (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className="flex-row justify-center gap-1.5">
          {Array.from({ length: pageCount }, (_, page) => (
            <View
              key={page}
              className={`h-1.5 rounded-full ${page === currentPage ? "w-4 bg-accent" : "w-1.5 bg-accent-soft"}`}
            />
          ))}
        </View>
      )}
      <FieldError field="categoryId" />
      <CategorySheet ref={categorySheet} onCreated={(category) => categoryId.field.onChange(category.id)} />
    </>
  );
}
