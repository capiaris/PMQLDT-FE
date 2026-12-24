import { Button, type ButtonProps } from 'antd';
import type { ReactNode } from 'react';

export type AppButtonVariant = 'primary' | 'default' | 'dashed' | 'text' | 'link' | 'danger';

export interface AppButtonProps {
  children?: ReactNode;
  variant?: AppButtonVariant;
  htmlType?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
  size?: 'small' | 'middle' | 'large';
  icon?: ReactNode;
  block?: boolean;
  className?: string;
}

export function AppButton({
  children,
  variant = 'default',
  htmlType = 'button',
  onClick,
  loading,
  disabled,
  size,
  icon,
  block,
  className,
}: AppButtonProps) {
  const type: ButtonProps['type'] =
    variant === 'danger' ? 'primary' : variant === 'default' ? 'default' : variant;
  return (
    <Button
      type={type}
      danger={variant === 'danger'}
      htmlType={htmlType}
      onClick={onClick}
      loading={loading}
      disabled={disabled}
      size={size}
      icon={icon}
      block={block}
      className={className}
    >
      {children}
    </Button>
  );
}
