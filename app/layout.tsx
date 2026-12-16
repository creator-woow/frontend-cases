import { FC, PropsWithChildren } from 'react';
import localFont from 'next/font/local';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { Metadata, Viewport } from 'next';

import { AntConfigProvider } from 'app/providers';
import { SITE_URL } from 'shared/config';

import 'app/styles/globals.css';

const primaryFont = localFont({
  src: '../src/app/styles/archivo.woff2',
  variable: '--font-primary',
  weight: '100 900',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Danil Ekkert, frontend engineer: React, Next.js, TypeScript',
    template: '%s | Danil Ekkert',
  },
};

export const viewport: Viewport = {
  themeColor: '#d1dfeb',
};

const RootLayout: FC<PropsWithChildren> = ({ children }) => (
  <html lang='en' className={primaryFont.variable}>
    <body>
      <AntdRegistry>
        <AntConfigProvider>
          <NuqsAdapter>{children}</NuqsAdapter>
        </AntConfigProvider>
      </AntdRegistry>
    </body>
  </html>
);

export default RootLayout;
