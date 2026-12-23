import { View } from "react-native";

import { Icon } from "./icon";

type CheckCircleProps = {
  checked: boolean;
};

export function CheckCircle({ checked }: CheckCircleProps) {
  return (
    <View
      className={`size-6 items-center justify-center rounded-full border-[1.5px] ${checked ? "border-accent bg-accent" : "border-text-muted"}`}
    >
      {checked && <Icon name="check" size="sm" color="on-accent" />}
    </View>
  );
}
