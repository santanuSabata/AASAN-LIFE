import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { RouterProvider } from './context/RouterContext.tsx';
import './index.css';

import { HelmetProvider } from "react-helmet-async";



createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </RouterProvider>
  </StrictMode>
);
