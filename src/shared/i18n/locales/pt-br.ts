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
    saveActivity: "Salvar atividade",
    name: "Nome",
    namePlaceholder: "Ex.: Tomar remédio",
    category: "Categoria",
    when: "Quando",
    atTime: "Horário",
    inPeriod: "Período",
    time: "Horário",
    repetition: "Repetição",
    repeat: {
      once: "Uma vez",
      daily: "Todo dia",
      weekdays: "Alguns dias",
    },
    date: "Data",
    startOn: "Início",
    endOn: "Fim",
    noEnd: "Sem fim",
    choose: "Escolher",
    newCategory: "Nova",
    today: "Hoje",
    done: "Pronto",
    moreOptions: "Mais opções",
    tolerance: "Tolerância",
    toleranceHint: "Até quanto tempo depois do horário ainda conta como no horário.",
    minutes: "{{count}} min",
    optional: "{{label}} (opcional)",
    errors: {
      nameRequired: "Dê um nome para a atividade",
      categoryRequired: "Escolha uma categoria",
      timingRequired: "Escolha horário ou período",
      timeRequired: "Escolha o horário",
      periodRequired: "Escolha o período",
      repeatRequired: "Escolha como a atividade se repete",
      dateRequired: "Escolha a data",
      weekdaysRequired: "Escolha pelo menos um dia",
      startRequired: "Escolha o início",
      endBeforeStart: "O fim não pode ser antes do início",
    },
  },
  periods: {
    morning: "Manhã",
    afternoon: "Tarde",
    evening: "Noite",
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
