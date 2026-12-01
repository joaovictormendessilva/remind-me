import { useState } from "react";
import { useController, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";
import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

import { useRoutineMemory } from "../routine-memory-provider";
import type { ActivityFormValues } from "./activity-form-types";
import { FieldError } from "./field-error";

const cardPadding = 16;

type CountPagesParams = {
  viewWidth: number;
  contentWidth: number;
};

const countPages = ({ viewWidth, contentWidth }: CountPagesParams) =>
  viewWidth > 0 && contentWidth > viewWidth + 1 ? Math.ceil(contentWidth / viewWidth) : 1;

export function CategoryField() {
  const { t } = useTranslation();
  const scheme = useAppColorScheme();
  const { categories } = useRoutineMemory();
  const { control } = useFormContext<ActivityFormValues>();
  const categoryId = useController({ control, name: "categoryId" });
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
        className="-mx-4"
        contentContainerStyle={{ gap: 8, paddingHorizontal: cardPadding }}
        scrollEventThrottle={32}
        onLayout={(event) => setViewWidth(event.nativeEvent.layout.width)}
        onContentSizeChange={(width) => setContentWidth(width)}
        onScroll={(event) => setScrollX(event.nativeEvent.contentOffset.x)}
      >
        {categories.map((category) => {
          const selected = categoryId.field.value === category.id;
          const tone = colors[scheme][`category-${category.color}-tone`];

          return (
            <Pressable
              key={category.id}
              accessibilityRole="radio"
              accessibilityLabel={category.name}
              accessibilityState={{ selected }}
              onPress={() => categoryId.field.onChange(category.id)}
              className="w-16 items-center gap-1.5 active:opacity-70"
            >
              <View
                className="size-13 items-center justify-center rounded-lg border-2"
                style={{
                  backgroundColor: colors[scheme][`category-${category.color}-tile`],
                  borderColor: selected ? tone : "transparent",
                }}
              >
                <Icon name={category.icon} size="lg" color={`category-${category.color}-tone`} />
              </View>
              <Text variant="caption" color={selected ? "text" : "text-muted"} numberOfLines={1}>
                {category.name}
              </Text>
            </Pressable>
          );
        })}

        <View accessibilityState={{ disabled: true }} className="w-16 items-center gap-1.5 opacity-50">
          <View className="size-13 items-center justify-center rounded-lg border-[1.5px] border-dashed border-text-muted">
            <Icon name="plus" size="lg" color="text-muted" />
          </View>
          <Text variant="caption" color="text-muted" numberOfLines={1}>
            {t("activityForm.newCategory")}
          </Text>
        </View>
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
    </>
  );
}
