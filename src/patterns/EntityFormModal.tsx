import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm, type Resolver } from 'react-hook-form';
import type { ZodType } from 'zod';
import { ApiClientError } from '@/core/http';
import { notifier } from '@/core/notify';
import {
  AppDate,
  AppFormField,
  AppInput,
  AppModal,
  AppNumberInput,
  AppSelect,
  AppTextarea,
} from '@/ui';


export type EntityFormFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'select'
  | 'multi-select'
  | 'date'
  | 'email'
  | 'password';

export interface EntityFormField {
  key: string;
  label: string;
  type: EntityFormFieldType;
  placeholder?: string;
  required?: boolean;
  options?: Array<{ label: string; value: string | number }>;
  disabled?: boolean;
  disabledOnEdit?: boolean;
  help?: string;
  colSpan?: 1 | 2;
}

export interface EntityFormModalProps<TValues extends Record<string, unknown>> {
  open: boolean;
  title: string;
  fields: EntityFormField[];
  schema: ZodType<TValues>;
  initialValues?: Partial<TValues> | null;
  submitText?: string;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (values: TValues) => Promise<unknown> | unknown;
}

type FormValues = Record<string, unknown>;

/**
 * Form tạo/sửa sinh từ config fields + Zod schema.
 * Tự map lỗi validate backend (error.details[].field) về đúng ô nhập.
 */
export function EntityFormModal<TValues extends Record<string, unknown>>({
  open,
  title,
  fields,
  schema,
  initialValues,
  submitText = 'Lưu',
  loading,
  onClose,
  onSubmit,
}: EntityFormModalProps<TValues>) {
  const isEdit = !!initialValues;
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema as unknown as ZodType<TValues, FormValues>) as unknown as Resolver<FormValues>,
    defaultValues: (initialValues ?? {}) as FormValues,
    mode: 'onBlur',
  });

  // Mở modal hoặc đổi bản ghi -> nạp lại giá trị ban đầu.
  useEffect(() => {
    if (open) reset((initialValues ?? {}) as FormValues);
  }, [open, initialValues, reset]);

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values as TValues);
    } catch (error) {
      if (error instanceof ApiClientError) {
        const fieldErrors = error.details.filter((detail) => detail.field);
        for (const detail of fieldErrors) {
          if (detail.field) {
            setError(detail.field, { message: detail.message });
          }
        }
        if (fieldErrors.length === 0) notifier.error(error.message);
      } else {
        notifier.error(error instanceof Error ? error.message : 'Có lỗi xảy ra.');
      }
    }
  });

  return (
    <AppModal
      open={open}
      title={title}
      onClose={onClose}
      onOk={() => void submit()}
      okText={submitText}
      confirmLoading={loading || isSubmitting}
      width={760}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
          {fields.map((field) => {
            const disabled = field.disabled || (field.disabledOnEdit && isEdit);
            const fieldError = errors[field.key]?.message;
            return (
              <div
                key={field.key}
                style={{ gridColumn: field.colSpan === 2 ? 'span 2' : undefined }}
              >
                <AppFormField
                  label={field.label}
                  name={field.key}
                  required={field.required}
                  error={typeof fieldError === 'string' ? fieldError : undefined}
                  extra={field.help}
                >
                  <Controller
                    name={field.key}
                    control={control}
                    render={({ field: controllerField }) => {
                      const value = controllerField.value;
                      switch (field.type) {
                        case 'textarea':
                          return (
                            <AppTextarea
                              value={(value as string) ?? ''}
                              onChange={controllerField.onChange}
                              placeholder={field.placeholder}
                              disabled={disabled}
                            />
                          );
                        case 'number':
                          return (
                            <AppNumberInput
                              value={(value as number | null) ?? null}
                              onChange={controllerField.onChange}
                              placeholder={field.placeholder}
                              disabled={disabled}
                            />
                          );
                        case 'select':
                          return (
                            <AppSelect
                              value={value as string | number | undefined}
                              onChange={controllerField.onChange}
                              options={field.options ?? []}
                              placeholder={field.placeholder}
                              disabled={disabled}
                              style={{ width: '100%' }}
                            />
                          );
                        case 'multi-select':
                          return (
                            <AppSelect
                              mode="multiple"
                              value={(value as Array<string | number>) ?? []}
                              onChange={controllerField.onChange}
                              options={field.options ?? []}
                              placeholder={field.placeholder}
                              disabled={disabled}
                              style={{ width: '100%' }}
                            />
                          );
                        case 'date':
                          return (
                            <AppDate
                              value={(value as string | null) ?? null}
                              onChange={controllerField.onChange}
                              placeholder={field.placeholder}
                              disabled={disabled}
                              style={{ width: '100%' }}
                            />
                          );
                        case 'email':
                          return (
                            <AppInput
                              type="email"
                              value={(value as string) ?? ''}
                              onChange={controllerField.onChange}
                              placeholder={field.placeholder}
                              disabled={disabled}
                            />
                          );
                        case 'password':
                          return (
                            <AppInput
                              type="password"
                              value={(value as string) ?? ''}
                              onChange={controllerField.onChange}
                              placeholder={field.placeholder}
                              disabled={disabled}
                            />
                          );
                        default:
                          return (
                            <AppInput
                              value={(value as string) ?? ''}
                              onChange={controllerField.onChange}
                              placeholder={field.placeholder}
                              disabled={disabled}
                            />
                          );
                      }
                    }}
                  />
                </AppFormField>
              </div>
            );
          })}
        </div>
      </form>
    </AppModal>
  );
}
