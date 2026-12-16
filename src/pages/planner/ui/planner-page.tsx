import { FC } from 'react';

import { CaseLayout } from 'widgets/case-layout';
import { JobPlanner } from 'widgets/job-planner';

export const PlannerPage: FC = () => (
  <CaseLayout
    title='A day plan two people can edit at once'
    description='Move a job to another time or person. It snaps to 15 minutes, refuses double bookings, and can be undone. If a colleague moves the same job first, you decide whose change stays. The server here is simulated.'
    sourcePath='widgets/job-planner'
  >
    <JobPlanner />
  </CaseLayout>
);
