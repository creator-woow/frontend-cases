import { FC } from 'react';
import { Metadata } from 'next';

import { BoardPage } from 'pages/board';

export const metadata: Metadata = {
  title: 'Live board with a million updates a second',
  description:
    '2,000 moving prices, a heatmap and a sortable table that stay responsive at a million updates a second.',
};

const RoutingPage: FC = () => <BoardPage />;

export default RoutingPage;
