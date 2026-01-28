import { Routes, Route } from "react-router-dom";
import { Suspense, lazy } from "react";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import ProtectedRoute, { AdminRoute } from '@/components/ProtectedRoute';

// 懒加载管理员页面组件
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const AdminPage = lazy(() => import('@/pages/AdminPage'));

export default function AdminApp() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        {/* 管理员登录路由 */}
        <Route path="/admin" element={<LoginPage />} />
        <Route path="/admin/login" element={<LoginPage />} />
        
        {/* 管理员后台路由 */}
        <Route path="/admin/dashboard" element={
          <AdminRoute>
            <AdminPage />
          </AdminRoute>
        } />
        
        {/* 默认重定向到登录页 */}
        <Route path="/admin/*" element={<LoginPage />} />
      </Routes>
    </Suspense>
  );
}
