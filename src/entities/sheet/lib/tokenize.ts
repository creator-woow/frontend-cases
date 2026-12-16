import { ErrorCode, Token, TokenType } from '../types';
import { FormulaError } from './formula-error';

const TOKEN_PATTERN =
  /\s*(?:(?<number>\d+(?:\.\d+)?|\.\d+)|"(?<text>[^"]*)"|(?<cell>\$?[A-Z]{1,3}\$?\d+)|(?<name>[A-Z]+)|(?<error>#REF!)|(?<symbol><=|>=|<>|[-+*/^&=<>(),:%]))\s*/iy;

const TOKEN_TYPES = [
  TokenType.Number,
  TokenType.Text,
  TokenType.Cell,
  TokenType.Name,
  TokenType.Error,
  TokenType.Symbol,
];

const CASE_INSENSITIVE_TYPES = [TokenType.Cell, TokenType.Name];

const createToken = (groups: Record<string, string | undefined>): Token => {
  const type =
    TOKEN_TYPES.find((item) => groups[item] !== undefined) ?? TokenType.Symbol;
  const text = groups[type] ?? '';

  return {
    type,
    text: CASE_INSENSITIVE_TYPES.includes(type) ? text.toUpperCase() : text,
  };
};

export const tokenize = (formula: string) => {
  const tokens: Token[] = [];
  let position = 1;

  while (position < formula.length) {
    TOKEN_PATTERN.lastIndex = position;

    const match = TOKEN_PATTERN.exec(formula);

    if (!match?.groups) throw new FormulaError(ErrorCode.Syntax);

    tokens.push(createToken(match.groups));
    position = TOKEN_PATTERN.lastIndex;
  }

  return tokens;
};
