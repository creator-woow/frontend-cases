import { ErrorCode, FormulaNode, NodeType, TokenType } from '../types';
import { createRange, parseAddress } from './address';
import { FormulaError } from './formula-error';
import { tokenize } from './tokenize';

const OPERATOR_LEVELS = [
  ['=', '<>', '<', '<=', '>', '>='],
  ['&'],
  ['+', '-'],
  ['*', '/'],
  ['^'],
];

const BOOLEANS: Record<string, boolean> = { TRUE: true, FALSE: false };

const createValue = (value: number | string | boolean): FormulaNode => ({
  type: NodeType.Value,
  value,
});

export const parseFormula = (formula: string): FormulaNode => {
  const tokens = tokenize(formula);
  let position = 0;

  const isNext = (...symbols: string[]) =>
    tokens[position]?.type === TokenType.Symbol &&
    symbols.includes(tokens[position].text);

  const takeToken = () => {
    const token = tokens[position];

    if (!token) throw new FormulaError(ErrorCode.Syntax);

    position += 1;

    return token;
  };

  const skipSymbol = (symbol: string) => {
    if (!isNext(symbol)) throw new FormulaError(ErrorCode.Syntax);

    position += 1;
  };

  const parseArguments = () => {
    const args: FormulaNode[] = [];

    skipSymbol('(');

    while (!isNext(')')) {
      if (args.length > 0) skipSymbol(',');

      args.push(parseLevel(0));
    }

    skipSymbol(')');

    return args;
  };

  const parseCell = (text: string): FormulaNode => {
    const address = parseAddress(text);

    if (!isNext(':')) return { type: NodeType.Cell, address };

    skipSymbol(':');

    const end = takeToken();

    if (end.type !== TokenType.Cell) throw new FormulaError(ErrorCode.Syntax);

    return {
      type: NodeType.Range,
      range: createRange(address, parseAddress(end.text)),
    };
  };

  const parsePrimary = (): FormulaNode => {
    const { type, text } = takeToken();

    switch (type) {
      case TokenType.Number:
        return createValue(Number(text));
      case TokenType.Text:
        return createValue(text);
      case TokenType.Cell:
        return parseCell(text);
      case TokenType.Name:
        return text in BOOLEANS
          ? createValue(BOOLEANS[text])
          : { type: NodeType.Call, name: text, args: parseArguments() };
      case TokenType.Error:
        throw new FormulaError(ErrorCode.Reference);
    }

    if (text !== '(') throw new FormulaError(ErrorCode.Syntax);

    const node = parseLevel(0);

    skipSymbol(')');

    return node;
  };

  const parsePercent = (): FormulaNode => {
    const node = parsePrimary();

    if (!isNext('%')) return node;

    skipSymbol('%');

    return {
      type: NodeType.Operation,
      operator: '/',
      left: node,
      right: createValue(100),
    };
  };

  const parseSign = (): FormulaNode => {
    if (!isNext('-', '+')) return parsePercent();

    return {
      type: NodeType.Operation,
      operator: takeToken().text,
      left: createValue(0),
      right: parseSign(),
    };
  };

  const parseLevel = (level: number): FormulaNode => {
    if (level === OPERATOR_LEVELS.length) return parseSign();

    let node = parseLevel(level + 1);

    while (isNext(...OPERATOR_LEVELS[level]))
      node = {
        type: NodeType.Operation,
        operator: takeToken().text,
        left: node,
        right: parseLevel(level + 1),
      };

    return node;
  };

  const node = parseLevel(0);

  if (position < tokens.length) throw new FormulaError(ErrorCode.Syntax);

  return node;
};
