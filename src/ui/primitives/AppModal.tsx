import { Modal } from 'antd';
import type { ReactNode } from 'react';

export interface AppModalProps {
  open: boolean;
  title?: ReactNode;
  onClose: () => void;
  onOk?: () => void;
  okText?: string;
  cancelText?: string;
  confirmLoading?: boolean;
  footer?: ReactNode | null;
  width?: number | string;
  children?: ReactNode;
  destroyOnClose?: boolean;
}

export function AppModal({
  open,
  title,
  onClose,
  onOk,
  okText = 'Lưu',
  cancelText = 'Hủy',
  confirmLoading,
  footer,
  width = 720,
  children,
  destroyOnClose = true,
}: AppModalProps) {
  return (
    <Modal
      open={open}
      title={title}
      onCancel={onClose}
      onOk={onOk}
      okText={okText}
      cancelText={cancelText}
      confirmLoading={confirmLoading}
      footer={footer}
      width={width}
      destroyOnClose={destroyOnClose}
    >
      {children}
    </Modal>
  );
}
