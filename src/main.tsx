import { QueryClientProvider } from '@tanstack/react-query';
import { App as AntdApp, ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { registerNotifier, setFallbackNotifier } from '@/core/notify';
import { queryClient } from '@/core/query';
import './index.css';

function NotifierBridge() {
  const app = AntdApp.useApp();
  registerNotifier(app);
  setFallbackNotifier({
    message: (text) => void app.message.info(text),
    error: (text) => void app.message.error(text),
  });
  return null;
}

function AppRoot() {
  return (
    <ConfigProvider locale={viVN}>
      <AntdApp>
        <NotifierBridge />
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AntdApp>
    </ConfigProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AppRoot />
    </QueryClientProvider>
  </StrictMode>,
);
