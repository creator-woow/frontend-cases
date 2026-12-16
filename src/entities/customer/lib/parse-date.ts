import { Nullable } from 'shared/types';

import { DateOrder } from '../types';

const ISO_DATE = /^(\d{4})-(\d{1,2})-(\d{1,2})/;
const LOCAL_DATE = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/;

const toIsoDate = (year: number, month: number, day: number) => {
  const date = new Date(Date.UTC(year, month - 1, day));
  const isReal = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;

  return isReal ? date.toISOString().slice(0, 10) : null;
};

export const parseDate = (value: string, order: DateOrder) => {
  const iso = ISO_DATE.exec(value);

  if (iso) return toIsoDate(+iso[1], +iso[2], +iso[3]);

  const local = LOCAL_DATE.exec(value);

  if (!local) return null;

  const [, first, second, year] = local.map(Number);

  return order === DateOrder.DayFirst
    ? toIsoDate(year, second, first)
    : toIsoDate(year, first, second);
};

interface DateOrderGuess {
  order: DateOrder;
  example: string;
}

export const guessDateOrder = (values: string[]): Nullable<DateOrderGuess> => {
  const example = values.find((value) => {
    const local = LOCAL_DATE.exec(value);

    return local && (+local[1] > 12 || +local[2] > 12);
  });

  if (!example) return null;

  return {
    example,
    order:
      parseInt(example, 10) > 12 ? DateOrder.DayFirst : DateOrder.MonthFirst,
  };
};
