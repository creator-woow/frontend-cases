import { FC } from 'react';
import { Metadata } from 'next';

import { PlannerPage } from 'pages/planner';

export const metadata: Metadata = {
  title: 'Job planner with drag and drop',
  description:
    'Drag, resize, undo and keyboard control, no double bookings, and a clear choice when two people move the same job.',
};

const RoutingPage: FC = () => <PlannerPage />;

export default RoutingPage;
