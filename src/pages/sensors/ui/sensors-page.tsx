import { FC, Suspense } from 'react';

import { CaseLayout } from 'widgets/case-layout';
import { SensorExplorer } from 'widgets/sensor-explorer';

export const SensorsPage: FC = () => (
  <CaseLayout
    title='A year of readings, and not one spike lost'
    description='One sensor, one reading a minute, 525,600 in total. Most charts average them to stay fast, and a three-minute overload disappears. Switch to “Plain average” to watch it happen. The data is generated.'
    sourcePath='widgets/sensor-explorer'
  >
    <Suspense>
      <SensorExplorer />
    </Suspense>
  </CaseLayout>
);
