import { App } from 'antd';

type NotifyFn = (message: string) => void;

/**
 * Bọc thông báo (toast / confirm) để features không import antd trực tiếp.
 * Đăng ký appApi từ <App> của antd trong AppRoot.
 */
let api: ReturnType<typeof App.useApp> | null = null;
let fallback: { message: NotifyFn; error: NotifyFn } | null = null;

export function registerNotifier(appApi: ReturnType<typeof App.useApp>): void {
  api = appApi;
}

export function setFallbackNotifier(notify: { message: NotifyFn; error: NotifyFn }): void {
  fallback = notify;
}

export const notifier = {
  success(message: string): void {
    if (api) api.message.success(message);
    else fallback?.message(message);
  },
  info(message: string): void {
    if (api) api.message.info(message);
    else fallback?.message(message);
  },
  warning(message: string): void {
    if (api) api.message.warning(message);
    else fallback?.message(message);
  },
  error(message: string): void {
    if (api) api.message.error(message);
    else fallback?.error(message);
  },
  async confirm(options: {
    title: string;
    content?: string;
    okText?: string;
    cancelText?: string;
    danger?: boolean;
  }): Promise<boolean> {
    if (!api) return Promise.resolve(window.confirm(options.content ?? options.title));
    const modalApi = api.modal;
    return new Promise((resolve) => {
      modalApi.confirm({
        title: options.title,
        content: options.content,
        okText: options.okText ?? 'Xác nhận',
        cancelText: options.cancelText ?? 'Hủy',
        okButtonProps: options.danger ? { danger: true } : undefined,
        onOk: () => resolve(true),
        onCancel: () => resolve(false),
      });
    });
  },
};
