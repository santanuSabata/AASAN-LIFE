import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { RouterProvider } from './context/RouterContext.tsx';
import { CmsProvider } from './context/CmsContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <RouterProvider>
        <CmsProvider>
          <HelmetProvider>
            <App />
            <Toaster
              position="bottom-right"
              toastOptions={{
                duration: 3200,
                style: {
                  borderRadius: '10px',
                  fontSize: '13px',
                  fontWeight: 600,
                },
              }}
            />
          </HelmetProvider>
        </CmsProvider>
      </RouterProvider>
    </ErrorBoundary>
  </StrictMode>
);
