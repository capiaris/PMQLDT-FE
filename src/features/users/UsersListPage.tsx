import { useState } from 'react';
import { useListQuery } from '@/core/hooks';
import { notifier } from '@/core/notify';
import { CrudListPage, EntityFormModal, PermissionGate } from '@/patterns';
import { AppButton, AppIcon } from '@/ui';
import {
  useCreateUser,
  useRestoreUser,
  useSoftDeleteUser,
  useUpdateUser,
  useUsersList,
  type User,
} from './users.api';
import { userColumns } from './users.columns';
import { userFilters } from './users.filters';
import { userFormFields, userFormSchema, type UserFormValues } from './users.form';

export function UsersListPage() {
  const query = useListQuery({ defaultLimit: 20, defaultSort: '-createdAt' });
  const { data, isLoading, refetch } = useUsersList(query.apiParams);
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const softDelete = useSoftDeleteUser();
  const restore = useRestoreUser();

  const [editing, setEditing] = useState<User | null>(null);
  const [openForm, setOpenForm] = useState(false);

  const handleSubmit = async (values: UserFormValues) => {
    if (editing) {
      const { password: _password, code: _code, ...rest } = values;
      await updateUser.mutateAsync({ id: editing.id, ...rest });
      notifier.success('Cập nhật người dùng thành công.');
    } else {
      await createUser.mutateAsync({ ...values, phone: values.phone || undefined });
      notifier.success('Tạo người dùng thành công.');
    }
    setOpenForm(false);
    await refetch();
  };

  const handleDelete = async (row: User) => {
    const ok = await notifier.confirm({
      title: 'Xóa người dùng',
      content: `Bạn có chắc muốn xóa mềm "${row.name}"?`,
      danger: true,
    });
    if (!ok) return;
    await softDelete.mutateAsync(row.id);
    notifier.success('Đã xóa mềm người dùng.');
    await refetch();
  };

  const handleRestore = async (id: string) => {
    await restore.mutateAsync(id);
    notifier.success('Đã khôi phục người dùng.');
    await refetch();
  };

  return (
    <>
      <CrudListPage<User>
        title="Quản lý người dùng"
        query={query}
        columns={userColumns}
        filters={userFilters}
        rows={data?.items ?? []}
        total={data?.meta.total ?? 0}
        loading={isLoading}
        onCreateClick={() => {
          setEditing(null);
          setOpenForm(true);
        }}
        onEditClick={(row) => {
          setEditing(row);
          setOpenForm(true);
        }}
        rowActions={(row) => (
          <div style={{ display: 'flex', gap: 4 }}>
            <PermissionGate permission="users:update">
              <AppButton
                variant="link"
                size="small"
                icon={<AppIcon name="edit" />}
                onClick={() => {
                  setEditing(row);
                  setOpenForm(true);
                }}
              >
                Sửa
              </AppButton>
            </PermissionGate>
            <PermissionGate permission="users:delete">
              <AppButton
                variant="link"
                size="small"
                icon={<AppIcon name="delete" />}
                onClick={() => void handleDelete(row)}
              >
                Xóa
              </AppButton>
            </PermissionGate>
            {row.deletedAt && (
              <AppButton variant="link" size="small" onClick={() => void handleRestore(row.id)}>
                Khôi phục
              </AppButton>
            )}
          </div>
        )}
      />

      <EntityFormModal<UserFormValues & Record<string, unknown>>
        open={openForm}
        title={editing ? 'Cập nhật người dùng' : 'Thêm người dùng mới'}
        fields={userFormFields}
        schema={userFormSchema}
        initialValues={
          editing
            ? {
                code: editing.code,
                email: editing.email,
                name: editing.name,
                password: '',
                phone: editing.phone ?? '',
                status: editing.status as 'ACTIVE' | 'INACTIVE',
                roles: editing.roles,
              }
            : { status: 'ACTIVE', roles: ['MEMBER'], password: '' }
        }
        onClose={() => setOpenForm(false)}
        onSubmit={handleSubmit}
      />
    </>
  );
}
