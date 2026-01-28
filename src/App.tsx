import { Routes, Route } from "react-router-dom";
import { Suspense, lazy } from "react";
import { AuthProvider } from '@/contexts/authContext';
import { Empty } from "@/components/Empty";
import { APIProvider } from "@/contexts/apiContext";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import ProtectedRoute from '@/components/ProtectedRoute';

// 懒加载页面组件
const Home = lazy(() => import('@/pages/Home'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const AIChatPage = lazy(() => import('@/pages/AIChatPage'));
const TutorialPage = lazy(() => import('@/pages/TutorialPage'));
const BatchTitlePage = lazy(() => import('@/pages/BatchTitlePage'));
const PromptLibraryPage = lazy(() => import('@/pages/PromptLibraryPage'));
const AdminDashboard = lazy(() => import('@/pages/AdminDashboard'));

export default function App() {
  return (
    <AuthProvider>
      <APIProvider>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* 公开路由 */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/templates" element={<Empty title="模板库" description="探索各种精美的预设模板" />} />
            <Route path="/tutorials" element={<TutorialPage />} />
            <Route path="/api" element={<Empty title="API文档" description="了解如何集成我们的服务" />} />
            
            {/* 需要登录的路由 */}
            <Route path="/settings" element={
              <ProtectedRoute>
                <Empty title="设置" description="配置您的账户和偏好" />
              </ProtectedRoute>
            } />
            <Route path="/ai-chat" element={
              <ProtectedRoute>
                <AIChatPage />
              </ProtectedRoute>
            } />
            <Route path="/batch-title" element={
              <ProtectedRoute>
                <BatchTitlePage />
              </ProtectedRoute>
            } />
            <Route path="/prompt-library" element={
              <ProtectedRoute>
                <PromptLibraryPage />
              </ProtectedRoute>
            } />
            
            {/* 管理员路由 */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            
            {/* 重定向确保正确的路由导航 */}
            <Route path="/ai-chat/" element={
              <ProtectedRoute>
                <AIChatPage />
              </ProtectedRoute>
            } />
            
            {/* 默认重定向 */}
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </APIProvider>
    </AuthProvider>
  );
}
