const light = {
  background: "#F1F4FC",
  surface: "#FFFFFF",
  text: "#1F2438",
  "text-muted": "#646B84",
  accent: "#5468D4",
  "on-accent": "#FFFFFF",
  "accent-soft": "#E4E9FB",
  "accent-ink": "#3A4BB0",
  "category-rose-tone": "#D9708F",
  "category-rose-tile": "#FBE7EE",
  "category-blue-tone": "#4F8BD6",
  "category-blue-tile": "#E4EFFB",
  "category-amber-tone": "#C8923A",
  "category-amber-tile": "#FBF1DE",
  "category-sage-tone": "#4FA477",
  "category-sage-tile": "#E3F3EA",
  "category-lilac-tone": "#8B6FD6",
  "category-lilac-tile": "#EEE7FB",
  "category-teal-tone": "#3FA5A8",
  "category-teal-tile": "#DFF4F4",
  "category-peach-tone": "#D9805E",
  "category-peach-tile": "#FCE9E0",
  "category-sky-tone": "#4AA5D2",
  "category-sky-tile": "#E2F3FB",
  "category-lime-tone": "#8AA548",
  "category-lime-tile": "#EEF4DE",
  "category-graphite-tone": "#7D80A0",
  "category-graphite-tile": "#ECEDF4",
} as const;

export type ColorToken = keyof typeof light;

export type ThemeColors = Record<ColorToken, string>;

const dark = {
  background: "#12151F",
  surface: "#1B1F2D",
  text: "#E9ECF6",
  "text-muted": "#9EA4BA",
  accent: "#9AA8F2",
  "on-accent": "#12151F",
  "accent-soft": "#262D4F",
  "accent-ink": "#C5CEFA",
  "category-rose-tone": "#F2A9BF",
  "category-rose-tile": "#3A2530",
  "category-blue-tone": "#93BBEA",
  "category-blue-tile": "#1F2C3D",
  "category-amber-tone": "#EBC57F",
  "category-amber-tile": "#3A3020",
  "category-sage-tone": "#9CD1B3",
  "category-sage-tile": "#1F3329",
  "category-lilac-tone": "#BBA6EC",
  "category-lilac-tile": "#2C2540",
  "category-teal-tone": "#86D1D3",
  "category-teal-tile": "#1C3334",
  "category-peach-tone": "#F3B699",
  "category-peach-tile": "#3B2A22",
  "category-sky-tone": "#9DD2EE",
  "category-sky-tile": "#1C3140",
  "category-lime-tone": "#BDD48B",
  "category-lime-tile": "#2C3320",
  "category-graphite-tone": "#B3B5CC",
  "category-graphite-tile": "#2A2B36",
} as const satisfies ThemeColors;

export const colors = { light, dark } as const;

export type ColorScheme = keyof typeof colors;
