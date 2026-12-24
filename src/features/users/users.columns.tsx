import type { AppColumn } from '@/ui';
import { AppTag } from '@/ui';
import type { User } from './users.api';

export const userColumns: AppColumn<User>[] = [
  { key: 'code', title: 'Mã', dataIndex: 'code', width: 140, sortable: true },
  { key: 'name', title: 'Họ tên', dataIndex: 'name', width: 200, sortable: true },
  { key: 'email', title: 'Email', dataIndex: 'email', width: 240, sortable: true },
  { key: 'phone', title: 'Điện thoại', dataIndex: 'phone', width: 140 },
  {
    key: 'status',
    title: 'Trạng thái',
    dataIndex: 'status',
    width: 120,
    sortable: true,
    render: (value) => (
      <AppTag tone={value === 'ACTIVE' ? 'success' : 'default'}>
        {value === 'ACTIVE' ? 'Hoạt động' : 'Ngưng'}
      </AppTag>
    ),
  },
  {
    key: 'roles',
    title: 'Vai trò',
    dataIndex: 'roles',
    width: 180,
    render: (value) => (Array.isArray(value) ? value.join(', ') : ''),
  },
  { key: 'createdAt', title: 'Ngày tạo', dataIndex: 'createdAt', width: 180, sortable: true },
];
