import { CUSTOMER_FIELD_ALIASES, CUSTOMER_FIELDS } from '../const';
import { ColumnMapping } from '../types';

export const guessMapping = (headers: string[]) =>
  CUSTOMER_FIELDS.reduce<ColumnMapping>(
    (mapping, field) => {
      const taken = Object.values(mapping);
      const index = headers.findIndex(
        (header, position) =>
          !taken.includes(position) &&
          CUSTOMER_FIELD_ALIASES[field].test(header),
      );

      return { ...mapping, [field]: index === -1 ? null : index };
    },
    { name: null, email: null, amount: null, date: null },
  );
