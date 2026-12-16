import { ErrorCode } from './types';

export const COLUMNS_COUNT = 11;

export const ROWS_COUNT = 10_050;

export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  [ErrorCode.Syntax]: 'The formula has a mistake or isn’t finished.',
  [ErrorCode.Cycle]: 'The formula depends on its own result.',
  [ErrorCode.Division]: 'The formula divides by zero or an empty cell.',
  [ErrorCode.Reference]: 'The formula points outside the sheet.',
  [ErrorCode.Value]: 'The formula expects a number but got text.',
  [ErrorCode.Name]:
    'Unknown function. Use SUM, AVERAGE, MIN, MAX, COUNT, IF or ROUND.',
};
