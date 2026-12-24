import { z } from 'zod';
import type { EntityFormField } from '@/patterns';

export const userFormSchema = z.object({
  code: z.string().min(1, 'Mã bắt buộc').max(50),
  email: z.string().email('Email không hợp lệ'),
  name: z.string().min(1, 'Họ tên bắt buộc').max(150),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự').max(128),
  phone: z.string().max(30).optional().or(z.literal('')),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  roles: z.array(z.string()),
});

export type UserFormValues = z.infer<typeof userFormSchema>;

export const userFormFields: EntityFormField[] = [
  { key: 'code', label: 'Mã', type: 'text', required: true, disabledOnEdit: true },
  { key: 'email', label: 'Email', type: 'email', required: true },
  { key: 'name', label: 'Họ tên', type: 'text', required: true, colSpan: 2 },
  { key: 'password', label: 'Mật khẩu', type: 'password', required: true, help: 'Tối thiểu 8 ký tự' },
  { key: 'phone', label: 'Điện thoại', type: 'text' },
  {
    key: 'status',
    label: 'Trạng thái',
    type: 'select',
    options: [
      { label: 'Hoạt động', value: 'ACTIVE' },
      { label: 'Ngưng hoạt động', value: 'INACTIVE' },
    ],
  },
  {
    key: 'roles',
    label: 'Vai trò',
    type: 'multi-select',
    options: [
      { label: 'SUPER_ADMIN', value: 'SUPER_ADMIN' },
      { label: 'MEMBER', value: 'MEMBER' },
    ],
  },
];
