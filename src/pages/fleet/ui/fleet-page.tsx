import { FC } from 'react';

import { CaseLayout } from 'widgets/case-layout';
import { FleetMap } from 'widgets/fleet-map';

export const FleetPage: FC = () => (
  <CaseLayout
    title='100,000 vans on one map, all of them moving'
    description='Every dot is a van that drives, turns at crossings and sometimes breaks down. No clusters hide them. Zoom in, pick one and follow it across the city. The city and the vans are generated.'
    sourcePath='widgets/fleet-map'
  >
    <FleetMap />
  </CaseLayout>
);
