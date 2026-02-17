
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
      setTimeout(() => { 
        if (loader) loader.style.display = 'none'; 
      }, 500);
    }
  };

  try {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
    // إخفاء اللودر بعد وقت قصير من الرندرة للتأكد من ظهور الواجهة
    setTimeout(hideLoader, 200);
  } catch (e) {
    console.error("Critical Render Error", e);
    hideLoader();
  }
};

// بدء التطبيق
renderApp();
