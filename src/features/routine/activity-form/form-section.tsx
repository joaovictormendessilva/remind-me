import { PropsWithChildren } from "react";

import { Card } from "@/shared/components/card";
import { Text } from "@/shared/components/text";

type FormSectionProps = PropsWithChildren<{ label: string }>;

export function FormSection({ label, children }: FormSectionProps) {
  return (
    <Card>
      <Text variant="small-strong" color="text-muted">
        {label}
      </Text>
      {children}
    </Card>
  );
}
