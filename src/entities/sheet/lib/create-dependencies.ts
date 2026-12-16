import { CellRange } from '../types';
import { getCellKey, getKeyAddress, getRangeSize, isInRange } from './address';

const isSingleCell = (range: CellRange) => {
  const { columns, rows } = getRangeSize(range);

  return columns * rows === 1;
};

export const createDependencies = () => {
  const cellDependents = new Map<number, Set<number>>();
  const rangeDependents = new Map<number, CellRange[]>();

  const addCellDependent = (precedent: number, key: number) => {
    const dependents = cellDependents.get(precedent);

    if (dependents) dependents.add(key);
    else cellDependents.set(precedent, new Set([key]));
  };

  return {
    add: (key: number, ranges: CellRange[]) => {
      const wideRanges = ranges.filter((range) => !isSingleCell(range));

      ranges
        .filter(isSingleCell)
        .forEach(({ from }) => addCellDependent(getCellKey(from), key));

      if (wideRanges.length > 0) rangeDependents.set(key, wideRanges);
    },
    remove: (key: number, ranges: CellRange[]) => {
      ranges
        .filter(isSingleCell)
        .forEach(({ from }) =>
          cellDependents.get(getCellKey(from))?.delete(key),
        );
      rangeDependents.delete(key);
    },
    forEachDependent: (key: number, onDependent: (key: number) => void) => {
      const address = getKeyAddress(key);

      cellDependents.get(key)?.forEach(onDependent);
      rangeDependents.forEach((ranges, dependent) => {
        if (ranges.some((range) => isInRange(range, address)))
          onDependent(dependent);
      });
    },
  };
};

export type Dependencies = ReturnType<typeof createDependencies>;
