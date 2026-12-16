import { CellRange, FormulaNode, NodeType } from '../types';
import { parseFormula } from './parse-formula';
import { isFormula } from './read-input';

export const getNodeRanges = (node: FormulaNode): CellRange[] => {
  switch (node.type) {
    case NodeType.Value:
      return [];
    case NodeType.Cell:
      return [{ from: node.address, to: node.address }];
    case NodeType.Range:
      return [node.range];
    case NodeType.Operation:
      return [...getNodeRanges(node.left), ...getNodeRanges(node.right)];
    case NodeType.Call:
      return node.args.flatMap(getNodeRanges);
  }
};

export const getFormulaRanges = (input: string) => {
  if (!isFormula(input)) return [];

  try {
    return getNodeRanges(parseFormula(input.trim()));
  } catch {
    return [];
  }
};
