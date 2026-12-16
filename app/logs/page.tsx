import { FC } from 'react';
import { Metadata } from 'next';

import { LogsPage } from 'pages/logs';

export const metadata: Metadata = {
  title: 'Search a million log lines as you type',
  description:
    'Instant search with regular expressions over a million log lines, a timeline of matches and the context around each one.',
};

const RoutingPage: FC = () => <LogsPage />;

export default RoutingPage;
