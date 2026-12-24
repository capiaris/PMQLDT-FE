import { UploadOutlined } from '@ant-design/icons';
import { Upload, type UploadProps } from 'antd';
import type { ReactNode } from 'react';

export interface AppUploadProps {
  accept?: string;
  maxSizeMb?: number;
  multiple?: boolean;
  disabled?: boolean;
  onFileSelected: (file: File) => void;
  children?: ReactNode;
}

export function AppUpload({
  accept = '.xlsx,.csv',
  maxSizeMb = 20,
  multiple = false,
  disabled,
  onFileSelected,
  children,
}: AppUploadProps) {
  const beforeUpload: UploadProps['beforeUpload'] = (file) => {
    if (file.size > maxSizeMb * 1024 * 1024) {
      return Upload.LIST_IGNORE;
    }
    onFileSelected(file as unknown as File);
    return false; // không upload tự động
  };

  return (
    <Upload
      accept={accept}
      multiple={multiple}
      disabled={disabled}
      beforeUpload={beforeUpload}
      showUploadList={false}
    >
      {children ?? (
        <span>
          <UploadOutlined /> Chọn tệp
        </span>
      )}
    </Upload>
  );
}
