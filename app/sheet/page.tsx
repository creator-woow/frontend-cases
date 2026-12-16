import { FC } from 'react';
import { Metadata } from 'next';

import { SheetPage } from 'pages/sheet';

export const metadata: Metadata = {
  title: 'Spreadsheet with 40,000 live formulas',
  description:
    'A spreadsheet with its own formula engine: dependent cells update in milliseconds, with undo and copy and paste from Excel.',
};

const RoutingPage: FC = () => <SheetPage />;

export default RoutingPage;
