import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Lazy load web vitals only when needed and after the app has loaded
if (process.env.NODE_ENV === 'production') {
  // Use dynamic import for better code splitting
  import('./reportWebVitals').then(({ default: reportWebVitals }) => {
    // Only report web vitals in production and when the page is idle
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => {
        reportWebVitals();
      });
    } else {
      // Fallback for browsers that don't support requestIdleCallback
      setTimeout(() => {
        reportWebVitals();
      }, 2000);
    }
  }).catch(error => {
    console.warn('Failed to load web vitals:', error);
  });
}
