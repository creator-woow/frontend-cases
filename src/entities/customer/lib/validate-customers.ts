import { ID } from 'shared/types';

import {
  Customer,
  CustomerErrors,
  CustomerField,
  CustomerValues,
  DateOrder,
} from '../types';
import { parseAmount } from './parse-amount';
import { parseDate } from './parse-date';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const validateValues = (
  { name, email, amount, date }: CustomerValues,
  order: DateOrder,
): CustomerErrors => ({
  ...(!name && { [CustomerField.Name]: 'Name is missing' }),
  ...(!EMAIL.test(email) && { [CustomerField.Email]: 'Not an email address' }),
  ...(parseAmount(amount) === null && {
    [CustomerField.Amount]: 'Not an amount',
  }),
  ...(!parseDate(date, order) && { [CustomerField.Date]: 'No such date' }),
});

export const validateCustomers = (
  customers: Pick<Customer, 'id' | 'values'>[],
  order: DateOrder,
): Customer[] => {
  const firstLineByEmail = new Map<string, ID>();

  return customers.map(({ id, values }) => {
    const errors = validateValues(values, order);

    if (errors.email) return { id, values, errors };

    const email = values.email.toLowerCase();
    const firstLine = firstLineByEmail.get(email);

    if (firstLine === undefined) {
      firstLineByEmail.set(email, id);
      return { id, values, errors };
    }

    return {
      id,
      values,
      errors: { ...errors, email: `Same email as line ${firstLine}` },
    };
  });
};

export const hasErrors = ({ errors }: Customer) =>
  Object.keys(errors).length > 0;

export const isOnlyDuplicate = ({ errors }: Customer) =>
  Object.keys(errors).length === 1 && !!errors.email?.startsWith('Same');

export const normalizeCustomer = (
  { values }: Customer,
  order: DateOrder,
): string[] => [
  values.name,
  values.email.toLowerCase(),
  parseAmount(values.amount)?.toFixed(2) ?? values.amount,
  parseDate(values.date, order) ?? values.date,
];
