import { FC } from 'react';
import { Metadata } from 'next';

import { SensorsPage } from 'pages/sensors';

export const metadata: Metadata = {
  title: '525,600 sensor readings in one chart',
  description:
    'A chart that stays fast on a year of minute-by-minute readings and never hides a spike or an outage.',
};

const RoutingPage: FC = () => <SensorsPage />;

export default RoutingPage;
