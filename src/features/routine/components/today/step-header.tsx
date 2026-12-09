import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { BackButton } from "@/shared/components/back-button";
import { Text } from "@/shared/components/text";

type StepHeaderProps = {
  title: string;
  onBack: () => void;
};

export function StepHeader({ title, onBack }: StepHeaderProps) {
  const { t } = useTranslation();

  return (
    <View className="gap-4">
      <BackButton label={t("today.back")} onPress={onBack} />
      <Text variant="body-strong" color="title-ink">
        {title}
      </Text>
    </View>
  );
}
