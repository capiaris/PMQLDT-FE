import type { AppFilterField } from '@/ui';

export const userFilters: AppFilterField[] = [
  {
    key: 'status',
    label: 'Trạng thái',
    type: 'select',
    operator: 'eq',
    options: [
      { label: 'Hoạt động', value: 'ACTIVE' },
      { label: 'Ngưng hoạt động', value: 'INACTIVE' },
    ],
  },
  {
    key: 'createdAt',
    label: 'Ngày tạo',
    type: 'date-range',
  },
];
