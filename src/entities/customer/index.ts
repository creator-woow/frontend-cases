export { CUSTOMER_FIELDS, CUSTOMER_FIELD_LABELS } from './const';
export { guessDateOrder } from './lib/parse-date';
export { guessMapping } from './lib/guess-mapping';
export {
  hasErrors,
  isOnlyDuplicate,
  normalizeCustomer,
  validateCustomers,
} from './lib/validate-customers';
export {
  CustomerField,
  DateOrder,
  type ColumnMapping,
  type Customer,
  type CustomerValues,
} from './types';
