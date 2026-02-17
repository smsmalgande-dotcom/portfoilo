
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const renderApp = () => {
  const rootElement = document.getElementById('root');
  if (!rootElement) return;

  const hideLoader = () => {
    const loader = document.getElementById('app-loader');
    if (loader) {
      loader.style.opacity = '0';
      setTimeout(() => { loader.style.display = 'none'; }, 500);
    }
  };

  try {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
    // تأخير بسيط لضمان انتهاء الرندرة قبل إخفاء اللودر
    setTimeout(hideLoader, 100);
  } catch (e) {
    console.error("Critical Render Error", e);
    hideLoader();
  }
};

// بدء التطبيق فوراً لأن Babel يقوم بتحميله بعد جاهزية المستند
renderApp();
