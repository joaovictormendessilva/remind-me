import { Pressable, View } from "react-native";

import { Text } from "./text";

export type SegmentedOption<Value extends string | number> = {
  value: Value;
  label: string;
};

type SegmentedControlProps<Value extends string | number> = {
  options: SegmentedOption<Value>[];
  value: Value | null;
  onChange: (value: Value) => void;
};

export function SegmentedControl<Value extends string | number>({
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) {
  return (
    <View accessibilityRole="radiogroup" className="flex-row gap-1 rounded-md bg-background p-1">
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            className={`min-h-10 flex-1 items-center justify-center rounded-sm px-1 ${selected ? "bg-accent-soft active:opacity-70" : "bg-background active:bg-accent-soft"}`}
          >
            <Text variant="small-strong" color={selected ? "accent-ink" : "text-muted"} numberOfLines={1} adjustsFontSizeToFit>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
