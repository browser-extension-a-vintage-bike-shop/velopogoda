import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/pt-serif/400.css';
import '@fontsource/pt-serif/700.css';
import './shop.css';
import ShopApp from './ShopApp.tsx';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ShopApp />
  </React.StrictMode>,
);
