import { FC } from 'react';

import { CaseLayout } from 'widgets/case-layout';
import { FormulaSheet } from 'widgets/formula-sheet';

export const SheetPage: FC = () => (
  <CaseLayout
    title='A spreadsheet with 40,000 live formulas'
    description='Change one price or the tax rate and every cell that depends on it updates, and only those. The formula language, the calculation order and the grid are written from scratch.'
    sourcePath='widgets/formula-sheet'
  >
    <FormulaSheet />
  </CaseLayout>
);
