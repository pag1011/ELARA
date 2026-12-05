import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

// Mount the application with routing, authentication, and toast notifications.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster
          position='top-right'
          toastOptions={{
            style: { background: '#1e293b', color: '#fff' },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
