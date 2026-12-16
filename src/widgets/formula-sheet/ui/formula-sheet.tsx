'use client';

import { FC, useEffect, useState } from 'react';

import { createSheet, Sheet } from 'entities/sheet';
import { Nullable } from 'shared/types';

import { createDemoCells } from '../lib/create-demo-cells';
import { SheetEditor } from './sheet-editor';

export const FormulaSheet: FC = () => {
  const [sheet, setSheet] = useState<Nullable<Sheet>>(null);

  useEffect(() => setSheet(createSheet(createDemoCells())), []);

  if (!sheet)
    return (
      <p className='h-[44rem] text-foreground-secondary'>
        Calculating 40,000 formulas…
      </p>
    );

  return <SheetEditor sheet={sheet} />;
};
