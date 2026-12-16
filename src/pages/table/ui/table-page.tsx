import { FC } from 'react';

import { CaseLayout } from 'widgets/case-layout';
import { TableChanges, TableComparison } from 'widgets/table-comparison';

export const TablePage: FC = () => (
  <CaseLayout
    title='Same 10,000 rows. One of these tables makes people wait.'
    description='The first is built the way dashboards often are, the second is how I’d hand it back to you. Search in both, or let the page type for you. The data is generated.'
    sourcePath='widgets/table-comparison'
  >
    <div className='flex flex-col gap-12'>
      <TableComparison />
      <section className='flex flex-col gap-3'>
        <h2 className='text-2xl font-bold'>What I changed</h2>
        <TableChanges />
      </section>
    </div>
  </CaseLayout>
);
