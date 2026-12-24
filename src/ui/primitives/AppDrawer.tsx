import { Drawer } from 'antd';
import type { ReactNode } from 'react';

export interface AppDrawerProps {
  open: boolean;
  title?: ReactNode;
  onClose: () => void;
  width?: number | string;
  children?: ReactNode;
  footer?: ReactNode;
  extra?: ReactNode;
}

export function AppDrawer({ open, title, onClose, width = 560, children, footer, extra }: AppDrawerProps) {
  return (
    <Drawer
      open={open}
      title={title}
      onClose={onClose}
      width={width}
      footer={footer}
      extra={extra}
      destroyOnClose
    >
      {children}
    </Drawer>
  );
}
