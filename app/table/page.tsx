import { FC } from 'react';
import { Metadata } from 'next';

import { TablePage } from 'pages/table';

export const metadata: Metadata = {
  title: 'Slow table, fixed',
  description:
    'Two tables with the same 10,000 rows. Search in both and compare the wait on your own device.',
};

const RoutingPage: FC = () => <TablePage />;

export default RoutingPage;
