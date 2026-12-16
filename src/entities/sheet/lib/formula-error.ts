import { ErrorCode } from '../types';

export class FormulaError extends Error {
  constructor(readonly code: ErrorCode) {
    super(code);
  }
}
