import { LogQuery } from '../types';

const escapeText = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const createMatcher = ({
  text,
  isRegex,
}: Pick<LogQuery, 'text' | 'isRegex'>) =>
  text ? new RegExp(isRegex ? text : escapeText(text), 'gim') : null;

export const getMatcherError = (query: Pick<LogQuery, 'text' | 'isRegex'>) => {
  try {
    createMatcher(query);
    return null;
  } catch {
    return 'This expression is not finished or has a mistake.';
  }
};
