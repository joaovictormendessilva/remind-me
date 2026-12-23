import { addDays, clockTimeOf, minutesPerDay, weekdayOf, type ClockTime } from "@/shared/utils/date-time";

import { defaultReminder } from "../activities/activity-constants";
import type { Activity, ActivityRepeat, ActivityTiming } from "../activities/activity-types";
import { occurrenceRules } from "../occurrences/occurrence-rules";
import type { Occurrence } from "../occurrences/occurrence-types";
import { scheduleRules } from "../schedule/schedule-rules";
import type { AppDay } from "../settings/settings-types";

export type SeedScenario = {
  number: number;
  activity: Activity;
  occurrences: Occurrence[];
  check: string;
};

export type SeedScenariosParams = {
  now: Date;
  dayEnd: ClockTime;
  categoryIds: string[];
};

type ActivityParams = {
  number: number;
  name: string;
  timing: ActivityTiming;
  repeat: ActivityRepeat;
};

const at = (time: ClockTime): ActivityTiming => ({ kind: "time", time, toleranceMinutes: 15 });

export const seedScenarios = ({ now, dayEnd, categoryIds }: SeedScenariosParams): SeedScenario[] => {
  const today = scheduleRules.toAppDay({ moment: now, dayEnd });
  const day = (offset: number) => addDays(today, offset);
  const nowMinute = scheduleRules.minuteOfDay({ moment: now, dayEnd });
  const fromNow = (minutes: number) => {
    const target = Math.min(Math.max(nowMinute + minutes, 0), minutesPerDay - 1);

    return clockTimeOf(new Date(now.getTime() + (target - nowMinute) * 60 * 1000));
  };
  const minutesAgo = (minutes: number) => new Date(now.getTime() - minutes * 60 * 1000).toISOString();
  const daily = (startOffset = -30, endOn: AppDay | null = null): ActivityRepeat => ({ kind: "daily", startOn: day(startOffset), endOn });

  const activity = ({ number, name, timing, repeat }: ActivityParams): Activity => ({
    id: `seed-${number}`,
    name: `${String(number).padStart(2, "0")} ${name}`,
    categoryId: categoryIds.length > 0 ? categoryIds[number % categoryIds.length] : null,
    timing,
    repeat,
    reminder: defaultReminder,
    createdAt: now.toISOString(),
    endedOn: null,
  });

  const row = (owner: Activity, originDay: AppDay, changes: Partial<Occurrence> = {}): Occurrence => ({
    ...occurrenceRules.toNewOccurrence(owner, originDay, "pending"),
    id: `${owner.id}-${originDay}`,
    ...changes,
  });

  const medicine = activity({ number: 1, name: "Remédio", timing: at(fromNow(90)), repeat: daily() });
  const stretch = activity({ number: 2, name: "Alongar", timing: at(fromNow(-120)), repeat: daily() });
  const reading = activity({ number: 3, name: "Ler", timing: { kind: "period", period: "evening" }, repeat: daily() });
  const water = activity({ number: 4, name: "Água", timing: { kind: "period", period: "morning" }, repeat: daily() });
  const yoga = activity({ number: 5, name: "Yoga", timing: at(fromNow(-180)), repeat: daily() });
  const english = activity({ number: 6, name: "Inglês", timing: at(fromNow(150)), repeat: daily() });
  const bill = activity({ number: 7, name: "Pagar conta", timing: at(fromNow(60)), repeat: { kind: "once", date: today } });
  const doctor = activity({ number: 8, name: "Consulta", timing: at(fromNow(-60)), repeat: { kind: "once", date: today } });
  const cleaning = activity({
    number: 9,
    name: "Faxina",
    timing: at("10:00"),
    repeat: { kind: "weekdays", weekdays: [weekdayOf(day(2))], startOn: day(-30), endOn: null },
  });
  const gym = activity({ number: 10, name: "Academia", timing: at("18:30"), repeat: daily() });
  const walk = activity({ number: 11, name: "Caminhar", timing: { kind: "period", period: "afternoon" }, repeat: daily() });
  const diary = activity({ number: 12, name: "Diário", timing: at("21:00"), repeat: daily(-10) });
  const course = activity({ number: 13, name: "Curso", timing: at("19:00"), repeat: daily(3) });
  const trip = activity({ number: 14, name: "Viagem", timing: at("07:30"), repeat: daily(-3, today) });
  const longName = activity({
    number: 15,
    name: "Revisar o relatório trimestral de despesas da equipe",
    timing: at(fromNow(30)),
    repeat: daily(),
  });

  return [
    {
      number: 1,
      activity: medicine,
      occurrences: [],
      check: "Hoje: Fiz agora, Fiz em outro horário, Adiar, Mudar horário, Mudar de dia e Pular hoje, cada um com Desfazer. Amanhã tem Já fiz; depois de amanhã não tem.",
    },
    {
      number: 2,
      activity: stretch,
      occurrences: [],
      check: "Hoje aparece Atrasada. Fiz em outro horário não deixa escolher depois de agora.",
    },
    {
      number: 3,
      activity: reading,
      occurrences: [],
      check: "Noite: não tem Adiar. Mudar período mostra a noite como atual e desativada.",
    },
    {
      number: 4,
      activity: water,
      occurrences: [],
      check: "Adiar para a tarde leva o card para a seção da tarde, com Desfazer.",
    },
    {
      number: 5,
      activity: yoga,
      occurrences: [row(yoga, today, { status: "done", confirmedAt: minutesAgo(170), recordedAt: minutesAgo(170) })],
      check: "Card feito hoje: a folha só tem Desfazer e o grupo Atividade.",
    },
    {
      number: 6,
      activity: english,
      occurrences: [
        row(english, today, { status: "rescheduled" }),
        row(english, today, { id: "seed-6-moved", day: day(2), time: "07:15", rescheduledFromId: `${english.id}-${today}`, recordedAt: minutesAgo(30) }),
      ],
      check: "Hoje: card apagado com Reagendada para; a folha tem Ver em e Desfazer mudança. Daqui a 2 dias: Reagendada de. Mudar o Inglês de amanhã para daqui a 2 dias às 07:15 bloqueia.",
    },
    {
      number: 7,
      activity: bill,
      occurrences: [],
      check: "Avulsa antes do horário: tem Excluir, sem registros, e não tem Encerrar.",
    },
    {
      number: 8,
      activity: doctor,
      occurrences: [],
      check: "Avulsa depois do horário: tem Duplicar e Excluir, e não tem Editar nem Encerrar.",
    },
    {
      number: 9,
      activity: cleaning,
      occurrences: [],
      check: "Daqui a 2 dias tem Já fiz. Depois de usar, hoje aparece Adiantada e o card de lá mostra Feita antes.",
    },
    {
      number: 10,
      activity: gym,
      occurrences: [row(gym, day(1), { status: "skipped", recordedAt: minutesAgo(60) })],
      check: "Amanhã: card pulado; a folha tem Desfazer.",
    },
    {
      number: 11,
      activity: walk,
      occurrences: [
        row(walk, today, { status: "rescheduled" }),
        row(walk, today, { id: "seed-11-moved", day: day(1), period: "morning", rescheduledFromId: `${walk.id}-${today}`, recordedAt: minutesAgo(30) }),
        row(walk, day(2), { period: "evening", timeEditedAt: minutesAgo(20) }),
        row(walk, day(3), { status: "skipped", recordedAt: minutesAgo(10) }),
      ],
      check: "Encerrar hoje: o card de hoje volta (a mudança é desfeita) e amanhã, +2 e +3 ficam sem Caminhar. Desfazer traz tudo de volta. Encerrada, ela não tem Mudar de dia.",
    },
    {
      number: 12,
      activity: diary,
      occurrences: [
        row(diary, day(-1), { status: "done", confirmedAt: minutesAgo(24 * 60), recordedAt: minutesAgo(24 * 60) }),
        row(diary, day(-2), { status: "notDone" }),
        row(diary, day(-3), { status: "skipped", recordedAt: minutesAgo(3 * 24 * 60) }),
        row(diary, day(-4), { status: "done", confirmedAt: minutesAgo(4 * 24 * 60), recordedAt: minutesAgo(4 * 24 * 60) }),
      ],
      check: "Excluir mostra 4 registros. Os cards de dias passados não abrem.",
    },
    {
      number: 13,
      activity: course,
      occurrences: [],
      check: "Começa daqui a 3 dias: não tem Encerrar. Duplicar abre o formulário com início hoje.",
    },
    {
      number: 14,
      activity: trip,
      occurrences: [],
      check: "O fim planejado é hoje: não tem Encerrar, e amanhã ela não aparece.",
    },
    {
      number: 15,
      activity: longName,
      occurrences: [],
      check: "Nome longo: conferir card, folha e snackbar com fonte 2x.",
    },
  ];
};
