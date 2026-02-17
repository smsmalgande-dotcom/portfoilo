
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const startApp = () => {
  const rootElement = document.getElementById('root');
  if (!rootElement) return;

  const root = ReactDOM.createRoot(rootElement);
  
  const hideLoader = () => {
    const loader = document.getElementById('app-loader');
    if (loader) {
      loader.style.opacity = '0';
      setTimeout(() => { loader.style.display = 'none'; }, 500);
    }
  };

  try {
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
    // إخفاء التحميل بعد ثانية واحدة من الرندرة
    setTimeout(hideLoader, 1000);
  } catch (error) {
    console.error("Critical Error:", error);
    hideLoader();
  }
};

// التأكد من تحميل الصفحة بالكامل قبل البدء
if (document.readyState === 'complete') {
  startApp();
} else {
  window.addEventListener('load', startApp);
}
