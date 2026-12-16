import { ID, Nullable } from 'shared/types';

export const enum CustomerField {
  Name = 'name',
  Email = 'email',
  Amount = 'amount',
  Date = 'date',
}

export const enum DateOrder {
  DayFirst = 'day-first',
  MonthFirst = 'month-first',
}

export type CustomerValues = Record<CustomerField, string>;

export type CustomerErrors = Partial<CustomerValues>;

export type ColumnMapping = Record<CustomerField, Nullable<number>>;

export interface Customer {
  id: ID;
  values: CustomerValues;
  errors: CustomerErrors;
}
