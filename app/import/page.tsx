import { FC } from 'react';
import { Metadata } from 'next';

import { ImportPage } from 'pages/import';

export const metadata: Metadata = {
  title: 'CSV import that survives messy files',
  description:
    'Reads 50,000 rows in the background, matches columns, finds duplicates and broken values, and lets you fix them in place.',
};

const RoutingPage: FC = () => <ImportPage />;

export default RoutingPage;
