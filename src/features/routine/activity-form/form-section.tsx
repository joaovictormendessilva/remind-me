import { PropsWithChildren } from "react";
import { LayoutChangeEvent, View } from "react-native";

import { Card } from "@/shared/components/card";
import { Text } from "@/shared/components/text";

type FormSectionProps = PropsWithChildren<{
  label: string;
  onLayout?: (event: LayoutChangeEvent) => void;
}>;

export function FormSection({ label, onLayout, children }: FormSectionProps) {
  return (
    <View onLayout={onLayout}>
      <Card>
        <Text variant="small-strong" color="text-muted">
          {label}
        </Text>
        {children}
      </Card>
    </View>
  );
}
