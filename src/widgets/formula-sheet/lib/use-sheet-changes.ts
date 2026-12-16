'use client';

import { useState } from 'react';

import { CellChange, Sheet } from 'entities/sheet';

interface HistoryStep {
  before: CellChange[];
  after: CellChange[];
}

export const useSheetChanges = (sheet: Sheet) => {
  const [undoSteps, setUndoSteps] = useState<HistoryStep[]>([]);
  const [redoSteps, setRedoSteps] = useState<HistoryStep[]>([]);
  const [lastUpdate, setLastUpdate] = useState(sheet.firstUpdate);

  const handleChange = (changes: CellChange[]) => {
    const after = changes.filter(
      ({ address, input }) => sheet.getInput(address) !== input,
    );

    if (after.length === 0) return;

    const before = after.map(({ address }) => ({
      address,
      input: sheet.getInput(address),
    }));

    setLastUpdate(sheet.setCells(after));
    setUndoSteps((prev) => [...prev, { before, after }]);
    setRedoSteps([]);
  };

  const handleUndo = () => {
    const step = undoSteps.at(-1);

    if (!step) return;

    setLastUpdate(sheet.setCells(step.before));
    setUndoSteps((prev) => prev.slice(0, -1));
    setRedoSteps((prev) => [...prev, step]);
  };

  const handleRedo = () => {
    const step = redoSteps.at(-1);

    if (!step) return;

    setLastUpdate(sheet.setCells(step.after));
    setRedoSteps((prev) => prev.slice(0, -1));
    setUndoSteps((prev) => [...prev, step]);
  };

  return {
    lastUpdate,
    canUndo: undoSteps.length > 0,
    canRedo: redoSteps.length > 0,
    handleChange,
    handleUndo,
    handleRedo,
  };
};
