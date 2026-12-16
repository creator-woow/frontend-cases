import { FC } from 'react';
import { Metadata } from 'next';

import { FleetPage } from 'pages/fleet';

export const metadata: Metadata = {
  title: '100,000 moving vans on one map',
  description:
    'A live fleet map drawn with WebGL: filter, pick and follow any of 100,000 vehicles without clusters or lag.',
};

const RoutingPage: FC = () => <FleetPage />;

export default RoutingPage;
