import { FC } from 'react';
import { Metadata } from 'next';

import { TicketsPage } from 'pages/tickets';

export const metadata: Metadata = {
  title: 'Ticket sale with 10,000 seats and 24,000 buyers',
  description:
    'A live seat map under heavy load: thousands of simulated buyers, seat holds with a timer and a fallback when a seat is taken first.',
};

const RoutingPage: FC = () => <TicketsPage />;

export default RoutingPage;
