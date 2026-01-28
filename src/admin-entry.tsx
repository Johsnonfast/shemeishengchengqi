import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/contexts/authContext';
import { APIProvider } from '@/contexts/apiContext';
import AdminApp from '@/admin/AdminApp';

ReactDOM.createRoot(document.getElementById('admin-root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <APIProvider>
          <AdminApp />
        </APIProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
