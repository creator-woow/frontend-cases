'use client';

import '@ant-design/v5-patch-for-react-19';
import { FC, PropsWithChildren } from 'react';
import { ConfigProvider, ThemeConfig } from 'antd';

const THEME: ThemeConfig = {
  token: {
    colorPrimary: '#0e1b26',
    colorLink: '#114fb0',
    colorText: '#0e1b26',
    colorTextPlaceholder: '#4b5a68',
    colorBorder: '#8797a5',
    colorError: '#bb1d1b',
    borderRadius: 6,
    controlHeight: 40,
    controlHeightSM: 32,
    fontSize: 16,
    fontFamily: 'var(--font-primary), system-ui, sans-serif',
  },
  components: {
    Button: {
      defaultShadow: 'none',
      primaryShadow: 'none',
    },
  },
};

export const AntConfigProvider: FC<PropsWithChildren> = ({ children }) => (
  <ConfigProvider theme={THEME} wave={{ disabled: true }}>
    {children}
  </ConfigProvider>
);
