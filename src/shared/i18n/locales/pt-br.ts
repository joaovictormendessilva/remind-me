export const ptBR = {
  tabs: {
    today: "Hoje",
    calendar: "Calendário",
    dashboard: "Resumo",
    settings: "Ajustes",
    add: "Nova atividade",
  },
  sheet: {
    close: "Fechar",
  },
  datePicker: {
    today: "Hoje",
    previousMonth: "Mês anterior",
    nextMonth: "Próximo mês",
  },
} as const;

type TranslationShape<T> = {
  [Key in keyof T]: T[Key] extends string ? string : TranslationShape<T[Key]>;
};

export type Translation = TranslationShape<typeof ptBR>;
