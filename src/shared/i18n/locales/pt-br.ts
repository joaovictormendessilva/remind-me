export const ptBR = {
  tabs: {
    today: "Hoje",
    calendar: "Calendário",
    dashboard: "Dashboard",
    settings: "Configurações",
  },
} as const;

type TranslationShape<T> = {
  [Key in keyof T]: T[Key] extends string ? string : TranslationShape<T[Key]>;
};

export type Translation = TranslationShape<typeof ptBR>;
