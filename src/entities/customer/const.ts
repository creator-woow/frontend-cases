import { CustomerField } from './types';

export const CUSTOMER_FIELDS = [
  CustomerField.Name,
  CustomerField.Email,
  CustomerField.Amount,
  CustomerField.Date,
];

export const CUSTOMER_FIELD_LABELS: Record<CustomerField, string> = {
  [CustomerField.Name]: 'Name',
  [CustomerField.Email]: 'Email',
  [CustomerField.Amount]: 'Order total',
  [CustomerField.Date]: 'Last order',
};

export const CUSTOMER_FIELD_ALIASES: Record<CustomerField, RegExp> = {
  [CustomerField.Name]: /name|customer|client|contact/i,
  [CustomerField.Email]: /e-?mail/i,
  [CustomerField.Amount]: /total|amount|sum|price|revenue/i,
  [CustomerField.Date]: /date|last|ordered|created/i,
};
