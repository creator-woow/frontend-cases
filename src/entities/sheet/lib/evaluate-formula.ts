import {
  CellAddress,
  CellValue,
  ErrorCode,
  FormulaNode,
  NodeType,
} from '../types';
import { getRangeAddresses } from './address';
import { FormulaError } from './formula-error';

type GetValue = (address: CellAddress) => CellValue;
type Operator = (left: CellValue, right: CellValue) => CellValue;
type SheetFunction = (args: FormulaNode[], getValue: GetValue) => CellValue;

const toNumber = (value: CellValue) => {
  const number = Number(value);

  if (Number.isNaN(number)) throw new FormulaError(ErrorCode.Value);

  return number;
};

const toText = (value: CellValue) => (value === null ? '' : String(value));

const compare = (left: CellValue, right: CellValue) =>
  typeof left === 'string' || typeof right === 'string'
    ? toText(left).localeCompare(toText(right), 'en', { sensitivity: 'base' })
    : toNumber(left) - toNumber(right);

const divide = (left: CellValue, right: CellValue) => {
  if (toNumber(right) === 0) throw new FormulaError(ErrorCode.Division);

  return toNumber(left) / toNumber(right);
};

const OPERATORS: Record<string, Operator> = {
  '+': (left, right) => toNumber(left) + toNumber(right),
  '-': (left, right) => toNumber(left) - toNumber(right),
  '*': (left, right) => toNumber(left) * toNumber(right),
  '/': divide,
  '^': (left, right) => toNumber(left) ** toNumber(right),
  '&': (left, right) => toText(left) + toText(right),
  '=': (left, right) => compare(left, right) === 0,
  '<>': (left, right) => compare(left, right) !== 0,
  '<': (left, right) => compare(left, right) < 0,
  '<=': (left, right) => compare(left, right) <= 0,
  '>': (left, right) => compare(left, right) > 0,
  '>=': (left, right) => compare(left, right) >= 0,
};

const readValue = (value: CellValue) => {
  if (value instanceof FormulaError) throw value;

  return value;
};

const getNumbers = (args: FormulaNode[], getValue: GetValue) =>
  args.flatMap((node) =>
    node.type === NodeType.Range
      ? getRangeAddresses(node.range)
          .map((address) => readValue(getValue(address)))
          .filter((value) => typeof value === 'number')
      : toNumber(evaluateFormula(node, getValue)),
  );

const getSum = (numbers: number[]) =>
  numbers.reduce((total, number) => total + number, 0);

const getAverage = (numbers: number[]) =>
  divide(getSum(numbers), numbers.length);

const getExtreme = (
  numbers: number[],
  choose: (a: number, b: number) => number,
) => (numbers.length > 0 ? numbers.reduce((a, b) => choose(a, b)) : 0);

const getArgument = (
  args: FormulaNode[],
  index: number,
  getValue: GetValue,
) => {
  if (!args[index]) throw new FormulaError(ErrorCode.Syntax);

  return evaluateFormula(args[index], getValue);
};

const FUNCTIONS: Record<string, SheetFunction> = {
  SUM: (args, getValue) => getSum(getNumbers(args, getValue)),
  AVERAGE: (args, getValue) => getAverage(getNumbers(args, getValue)),
  MIN: (args, getValue) => getExtreme(getNumbers(args, getValue), Math.min),
  MAX: (args, getValue) => getExtreme(getNumbers(args, getValue), Math.max),
  COUNT: (args, getValue) => getNumbers(args, getValue).length,
  IF: (args, getValue) => {
    if (getArgument(args, 0, getValue)) return getArgument(args, 1, getValue);

    return args[2] ? getArgument(args, 2, getValue) : false;
  },
  ROUND: (args, getValue) => {
    const digits = args[1] ? toNumber(getArgument(args, 1, getValue)) : 0;

    return (
      Math.round(toNumber(getArgument(args, 0, getValue)) * 10 ** digits) /
      10 ** digits
    );
  },
};

export const evaluateFormula = (
  node: FormulaNode,
  getValue: GetValue,
): CellValue => {
  switch (node.type) {
    case NodeType.Value:
      return node.value;
    case NodeType.Cell:
      return readValue(getValue(node.address));
    case NodeType.Range:
      throw new FormulaError(ErrorCode.Value);
    case NodeType.Operation:
      return OPERATORS[node.operator](
        evaluateFormula(node.left, getValue),
        evaluateFormula(node.right, getValue),
      );
    case NodeType.Call: {
      if (!Object.hasOwn(FUNCTIONS, node.name))
        throw new FormulaError(ErrorCode.Name);

      return FUNCTIONS[node.name](node.args, getValue);
    }
  }
};
