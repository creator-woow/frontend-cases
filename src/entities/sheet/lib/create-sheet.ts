import {
  CellAddress,
  CellChange,
  CellValue,
  ErrorCode,
  FormulaNode,
} from '../types';
import { getCellKey } from './address';
import { createDependencies } from './create-dependencies';
import { evaluateFormula } from './evaluate-formula';
import { FormulaError } from './formula-error';
import { getNodeRanges } from './get-formula-ranges';
import { parseFormula } from './parse-formula';
import { isFormula, readInput } from './read-input';
import { sortDependents } from './sort-dependents';

const catchFormulaError = (calculate: () => CellValue): CellValue => {
  try {
    return calculate();
  } catch (error) {
    if (error instanceof FormulaError) return error;

    throw error;
  }
};

export const createSheet = (initialCells: CellChange[]) => {
  const inputs = new Map<number, string>();
  const formulas = new Map<number, FormulaNode>();
  const values = new Map<number, CellValue>();
  const dependencies = createDependencies();

  const getInput = (address: CellAddress) =>
    inputs.get(getCellKey(address)) ?? '';

  const getValue = (address: CellAddress) =>
    values.get(getCellKey(address)) ?? null;

  const removeFormula = (key: number) => {
    const formula = formulas.get(key);

    if (!formula) return;

    dependencies.remove(key, getNodeRanges(formula));
    formulas.delete(key);
  };

  const addFormula = (key: number, input: string) => {
    const formula = parseFormula(input.trim());

    formulas.set(key, formula);
    dependencies.add(key, getNodeRanges(formula));

    return null;
  };

  const setInput = ({ address, input }: CellChange) => {
    const key = getCellKey(address);

    removeFormula(key);

    if (input === '') inputs.delete(key);
    else inputs.set(key, input);

    values.set(
      key,
      isFormula(input)
        ? catchFormulaError(() => addFormula(key, input))
        : readInput(input),
    );
  };

  const calculate = (key: number) => {
    const formula = formulas.get(key);

    if (formula)
      values.set(
        key,
        catchFormulaError(() => evaluateFormula(formula, getValue)),
      );
  };

  const setCells = (changes: CellChange[]) => {
    const startedAt = performance.now();

    changes.forEach(setInput);

    const { order, loopKeys } = sortDependents(
      changes.map(({ address }) => getCellKey(address)),
      dependencies,
    );

    order.forEach(calculate);
    loopKeys.forEach((key) =>
      values.set(key, new FormulaError(ErrorCode.Cycle)),
    );

    return {
      calculatedCount:
        order.filter((key) => formulas.has(key)).length + loopKeys.length,
      duration: performance.now() - startedAt,
    };
  };

  return {
    firstUpdate: setCells(initialCells),
    getInput,
    getValue,
    setCells,
  };
};

export type Sheet = ReturnType<typeof createSheet>;
