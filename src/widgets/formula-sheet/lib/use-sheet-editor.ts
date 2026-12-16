'use client';

import { ClipboardEvent, KeyboardEvent, useRef, useState } from 'react';

import {
  CellAddress,
  createRange,
  formatAddress,
  getFormulaRanges,
  getRangeAddresses,
  isFormula,
  ROWS_COUNT,
  Sheet,
} from 'entities/sheet';
import { Nullable } from 'shared/types';

import { SheetGridHandle } from '../ui/sheet-grid';
import { readClipboard, writeClipboard } from './clipboard';
import { getNextAddress } from './get-next-address';
import { useSheetChanges } from './use-sheet-changes';

const ADDRESS_EXPECTED_PATTERN = /[=(,+\-*/^&<>:]\s*$/;

const FIRST_CELL: CellAddress = { column: 2, row: 1 };

export const useSheetEditor = (sheet: Sheet) => {
  const gridRef = useRef<SheetGridHandle>(null);
  const [anchor, setAnchor] = useState(FIRST_CELL);
  const [focus, setFocus] = useState(FIRST_CELL);
  const [draft, setDraft] = useState<Nullable<string>>(null);
  const [isCellFocused, setIsCellFocused] = useState(false);
  const changes = useSheetChanges(sheet);

  const selection = createRange(anchor, focus);
  const input = draft ?? sheet.getInput(anchor);

  const select = (address: CellAddress, isExtending = false) => {
    if (!isExtending) setAnchor(address);

    setFocus(address);
  };

  const selectAndShow = (address: CellAddress, isExtending = false) => {
    select(address, isExtending);
    gridRef.current?.showCell(address);
  };

  const startEditing = (text: string) => {
    setDraft(text);
    setIsCellFocused(true);
  };

  const commitDraft = () => {
    if (draft === null) return;

    changes.handleChange([{ address: anchor, input: draft }]);
    setDraft(null);
    setIsCellFocused(false);
  };

  const cancelDraft = () => {
    setDraft(null);
    setIsCellFocused(false);
    gridRef.current?.focus();
  };

  const handleCellPress = (address: CellAddress, isExtending: boolean) => {
    if (
      draft !== null &&
      isFormula(draft) &&
      ADDRESS_EXPECTED_PATTERN.test(draft)
    ) {
      setDraft(draft + formatAddress(address));
      return false;
    }

    commitDraft();
    select(address, isExtending);

    return true;
  };

  const clearSelection = () =>
    changes.handleChange(
      getRangeAddresses(selection).map((address) => ({ address, input: '' })),
    );

  const handleGridKeyDown = (e: KeyboardEvent) => {
    if (draft !== null) return;

    const isCommand = e.ctrlKey || e.metaKey;
    const nextAddress = getNextAddress(focus, e.key, isCommand);

    if (nextAddress) {
      selectAndShow(nextAddress, e.shiftKey);
    } else if (isCommand && e.code === 'KeyZ') {
      if (e.shiftKey) changes.handleRedo();
      else changes.handleUndo();
    } else if (e.key === 'Enter' || e.key === 'F2') {
      startEditing(sheet.getInput(anchor));
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      clearSelection();
    } else if (e.key.length === 1 && !isCommand && !e.altKey) {
      startEditing(e.key);
    } else {
      return;
    }

    e.preventDefault();
  };

  const handleInputKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      cancelDraft();
    } else if (e.key === 'Enter' || (e.key === 'Tab' && draft !== null)) {
      const move = e.key === 'Enter' ? 'ArrowDown' : 'ArrowRight';

      e.preventDefault();
      e.stopPropagation();
      commitDraft();
      selectAndShow(getNextAddress(anchor, move, false) ?? anchor);
      gridRef.current?.focus();
    }
  };

  const handleCopy = (e: ClipboardEvent) => {
    if (draft !== null) return;

    writeClipboard(e.clipboardData, sheet, selection);
    e.preventDefault();
  };

  const handleCut = (e: ClipboardEvent) => {
    if (draft !== null) return;

    handleCopy(e);
    clearSelection();
  };

  const handlePaste = (e: ClipboardEvent) => {
    if (draft !== null) return;

    const pasted = readClipboard(e.clipboardData, selection);

    e.preventDefault();

    if (pasted.length === 0) return;

    changes.handleChange(pasted);
    setAnchor(pasted[0].address);
    setFocus(pasted[pasted.length - 1].address);
  };

  return {
    gridRef,
    anchor,
    selection,
    draft,
    input,
    isCellFocused,
    precedents: getFormulaRanges(input),
    changes,
    handleDraftChange: setDraft,
    handleDraftCommit: commitDraft,
    handleInputKeyDown,
    handleCellPress,
    handleCellExtend: setFocus,
    handleCellEdit: () => startEditing(sheet.getInput(anchor)),
    handleColumnSelect: (column: number) => {
      commitDraft();
      setAnchor({ column, row: 0 });
      setFocus({ column, row: ROWS_COUNT - 1 });
    },
    gridEvents: {
      onKeyDown: handleGridKeyDown,
      onCopy: handleCopy,
      onCut: handleCut,
      onPaste: handlePaste,
    },
  };
};

export type SheetEditor = ReturnType<typeof useSheetEditor>;
