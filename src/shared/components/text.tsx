import { Text as NativeText, TextProps as NativeTextProps } from "react-native";

import { ColorToken } from "@/shared/theme/colors";

const variantClasses = {
  display: "text-display font-sans-bold",
  title: "text-title font-sans-semibold",
  body: "text-body font-sans-regular",
  "body-strong": "text-body font-sans-semibold",
  small: "text-small font-sans-regular",
  "small-strong": "text-small font-sans-semibold",
  caption: "text-caption font-sans-regular",
} as const;

type TextColor = Extract<
  ColorToken,
  "text" | "text-muted" | "title-ink" | "accent" | "accent-ink" | "on-accent" | "on-inverse" | "inverse-accent" | "danger" | "late-ink" | "done-ink"
>;

const colorClasses: Record<TextColor, string> = {
  text: "text-text",
  "text-muted": "text-text-muted",
  "title-ink": "text-title-ink",
  accent: "text-accent",
  "accent-ink": "text-accent-ink",
  "on-accent": "text-on-accent",
  "on-inverse": "text-on-inverse",
  "inverse-accent": "text-inverse-accent",
  danger: "text-danger",
  "late-ink": "text-late-ink",
  "done-ink": "text-done-ink",
};

const alignClasses = {
  left: "text-left",
  center: "text-center",
} as const;

type TextProps = Omit<NativeTextProps, "style" | "className"> & {
  variant?: keyof typeof variantClasses;
  color?: TextColor;
  align?: keyof typeof alignClasses;
};

export function Text({ variant = "body", color = "text", align = "left", ...props }: TextProps) {
  return (
    <NativeText
      className={`${variantClasses[variant]} ${colorClasses[color]} ${alignClasses[align]}`}
      {...props}
    />
  );
}
