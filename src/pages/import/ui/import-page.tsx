import { FC } from 'react';

import { CaseLayout } from 'widgets/case-layout';
import { CustomerImport } from 'widgets/customer-import';

export const ImportPage: FC = () => (
  <CaseLayout
    title='Import a messy file without sending it back'
    description='Many import screens reject the whole file because of one bad row. This one reads 50,000 rows in the background, matches the columns, and lets you fix only what is broken.'
    sourcePath='widgets/customer-import'
  >
    <CustomerImport />
  </CaseLayout>
);
