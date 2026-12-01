import { useState } from "react";
import { TextInput } from "react-native";

import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

type TextFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  accessibilityLabel?: string;
  maxLength?: number;
};

export function TextField({ value, onChangeText, onBlur, placeholder, accessibilityLabel, maxLength }: TextFieldProps) {
  const scheme = useAppColorScheme();
  const [focused, setFocused] = useState(false);

  const handleBlur = () => {
    setFocused(false);
    onBlur?.();
  };

  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
      placeholder={placeholder}
      placeholderTextColor={colors[scheme]["text-muted"]}
      accessibilityLabel={accessibilityLabel ?? placeholder}
      maxLength={maxLength}
      cursorColor={colors[scheme].accent}
      selectionColor={colors[scheme].accent}
      className={`min-h-12 rounded-md border-[1.5px] bg-background py-3 pl-4 pr-4 font-sans-regular text-body text-text ${focused ? "border-accent" : "border-transparent"}`}
    />
  );
}
