import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";

type StepHeaderProps = {
  title: string;
  onBack: () => void;
};

export function StepHeader({ title, onBack }: StepHeaderProps) {
  const { t } = useTranslation();

  return (
    <View className="gap-4">
      <Pressable
        accessibilityRole="button"
        onPress={onBack}
        hitSlop={8}
        className="-mx-2 flex-row items-center gap-1 self-start rounded-md px-2 py-1 active:bg-pressed"
      >
        <Icon name="chevron-left" size="sm" color="accent-ink" />
        <Text variant="body-strong" color="accent-ink">
          {t("today.back")}
        </Text>
      </Pressable>
      <Text variant="body-strong" color="title-ink">
        {title}
      </Text>
    </View>
  );
}
