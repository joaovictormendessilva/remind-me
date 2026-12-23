import { Fragment, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { BackButton } from "@/shared/components/back-button";
import { BackgroundBubbles } from "@/shared/components/background-bubbles";
import { Button } from "@/shared/components/button";
import { CheckCircle } from "@/shared/components/check-circle";
import { Divider } from "@/shared/components/divider";
import { EmptyState } from "@/shared/components/empty-state";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { Screen } from "@/shared/components/screen";
import { SectionCard } from "@/shared/components/section-card";
import type { SheetHandle } from "@/shared/components/sheet";
import { useSnackbar } from "@/shared/components/snackbar";
import { SummaryPill } from "@/shared/components/summary-pill";
import { Text } from "@/shared/components/text";
import { useNow } from "@/shared/utils/use-now";

import { MoveActivitiesSheet } from "./move-activities-sheet";
import { useScheduleText } from "./use-schedule-text";

import { activityRules } from "../../model/activities/activity-rules";
import { useActivities } from "../../model/activities/use-activities";
import { useMoveToCategory } from "../../model/activities/use-move-to-category";
import type { Category } from "../../model/categories/category-types";
import { useCategories } from "../../model/categories/use-categories";
import { scheduleRules } from "../../model/schedule/schedule-rules";
import { defaultSettings } from "../../model/settings/settings-constants";
import { useSettings } from "../../model/settings/use-settings";
import { CategorySheet, CategorySheetHandle } from "../category-sheet/category-sheet";

type OrganizeActivitiesProps = {
  onBack: () => void;
};

export function OrganizeActivities({ onBack }: OrganizeActivitiesProps) {
  const { t } = useTranslation();
  const activitiesQuery = useActivities();
  const { data: categories = [] } = useCategories();
  const { data: settings = defaultSettings } = useSettings();
  const { dayEnd, periodStarts } = settings;
  const today = scheduleRules.toAppDay({ moment: useNow(), dayEnd });
  const scheduleText = useScheduleText();
  const moveToCategory = useMoveToCategory();
  const snackbar = useSnackbar();
  const moveSheet = useRef<SheetHandle>(null);
  const categorySheet = useRef<CategorySheetHandle>(null);
  const [chosenIds, setChosenIds] = useState<string[]>([]);
  const activities = activityRules.withoutCategory({ activities: activitiesQuery.data ?? [], today, dayEnd, periodStarts });
  const activityIds = activities.map(({ id }) => id);
  const selectedIds = activityIds.filter((id) => chosenIds.includes(id));
  const isAllSelected = selectedIds.length === activityIds.length;

  const select = (ids: string[]) => {
    snackbar.hide();
    setChosenIds(ids);
  };

  const toggle = (id: string) =>
    select(selectedIds.includes(id) ? selectedIds.filter((selectedId) => selectedId !== id) : [...selectedIds, id]);

  const showMoveError = () => snackbar.show({ message: t("organize.moveError"), icon: "circle-alert" });

  const moveTo = (category: Category) =>
    moveToCategory.mutate(
      { activityIds: selectedIds, categoryId: category.id },
      {
        onSuccess: () => {
          setChosenIds([]);
          snackbar.show({
            message: t("organize.moved", { count: selectedIds.length, category: category.name }),
            icon: "tag",
            action: {
              label: t("today.undo"),
              onPress: () => moveToCategory.mutate({ activityIds: selectedIds, categoryId: null }, { onError: showMoveError }),
            },
          });
          if (isAllSelected) onBack();
        },
        onError: showMoveError,
      },
    );

  return (
    <Screen
      hasTabBar
      className="gap-4"
      footer={
        activities.length > 0 && (
          <View className="rounded-full bg-background">
            <Button
              label={t("organize.move", { count: selectedIds.length })}
              size="lg"
              disabled={selectedIds.length === 0 || moveToCategory.isPending}
              onPress={() => moveSheet.current?.open()}
            />
          </View>
        )
      }
    >
      <BackgroundBubbles />
      <BackButton label={t("sheet.back")} onPress={onBack} />
      <PageHeader label={t("organize.label")} labelIcon="tag" title={t("categorySheet.noCategory")} />
      {activities.length > 0 && (
        <>
          <SummaryPill
            parts={[
              <Text key="note" variant="small-strong" color="text-muted">
                {t("organize.note")}
              </Text>,
            ]}
          />
          <SectionCard
            label={t("categoryList.activityCount", { count: activities.length })}
            action={{
              label: t(isAllSelected ? "organize.clearSelection" : "organize.selectAll"),
              onPress: () => select(isAllSelected ? [] : activityIds),
            }}
          >
            <View>
              {activities.map((activity, index) => {
                const checked = selectedIds.includes(activity.id);

                return (
                  <Fragment key={activity.id}>
                    {index > 0 && <Divider />}
                    <ListRow
                      leading={<CheckCircle checked={checked} />}
                      title={activity.name}
                      description={scheduleText({ activity, today })}
                      hasChevron={false}
                      checked={checked}
                      onPress={() => toggle(activity.id)}
                    />
                  </Fragment>
                );
              })}
            </View>
          </SectionCard>
        </>
      )}
      {activitiesQuery.isSuccess && activities.length === 0 && <EmptyState icon="tag" title={t("organize.emptyTitle")} />}

      <MoveActivitiesSheet
        ref={moveSheet}
        activityCount={selectedIds.length}
        categories={categories}
        onChoose={moveTo}
        onNewCategory={() => categorySheet.current?.open()}
      />
      <CategorySheet ref={categorySheet} onSaved={moveTo} />
    </Screen>
  );
}
