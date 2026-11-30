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
  categories: {
    health: "Saúde",
    studies: "Estudos",
    work: "Trabalho",
    home: "Casa",
    personal: "Pessoal",
  },
  activityForm: {
    title: "Nova atividade",
    cancel: "Cancelar",
    save: "Salvar",
  },
  datePicker: {
    today: "Hoje",
    previousMonth: "Mês anterior",
    nextMonth: "Próximo mês",
    availableFrom: "A partir de {{date}}",
  },
  timePicker: {
    hour: "Hora",
    minute: "Minuto",
    period: "AM ou PM",
    am: "AM",
    pm: "PM",
  },
} as const;

type TranslationShape<T> = {
  [Key in keyof T]: T[Key] extends string ? string : TranslationShape<T[Key]>;
};

export type Translation = TranslationShape<typeof ptBR>;
