import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../contexts/authContext';
import {
  Sparkles,
  Sun,
  Moon,
  User,
  LogOut,
  Menu,
  X,
  Layers,
  MessageSquare,
  FileText,
  Settings,
  Search,
  Shield
} from 'lucide-react';

interface NavigationBarProps {
  currentPage?: string;
}

const NavigationBar: React.FC<NavigationBarProps> = ({ currentPage }) => {
  const navigate = useNavigate();
  const { toggleTheme, isDark } = useTheme();
  const { user, state, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isAuthenticated = state?.isAuthenticated || false;

  // 登出处理
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 ${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border-b transition-all duration-300 shadow-sm`}>
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo和标题 */}
        <div className="flex items-center space-x-2">
          <motion.div
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="text-indigo-500"
          >
            <Sparkles size={24} />
          </motion.div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
            ContentCreator
          </h1>
        </div>

        {/* 桌面导航 */}
        <nav className="hidden md:flex items-center space-x-8">
          <a
            href="/"
            className={`font-medium hover:text-indigo-500 transition-colors ${currentPage === 'home' ? 'text-indigo-500' : ''}`}
          >
            首页
          </a>
          <a
            href="/batch-title"
            className={`font-medium hover:text-indigo-500 transition-colors flex items-center ${currentPage === 'batch-title' ? 'text-indigo-500' : ''}`}
          >
            <Layers className="mr-1" size={16} />
            标题文案
          </a>
          <a
            href="/ai-chat"
            className={`font-medium hover:text-indigo-500 transition-colors flex items-center ${currentPage === 'ai-chat' ? 'text-indigo-500' : ''}`}
          >
            <MessageSquare className="mr-1" size={16} />
            提示词
          </a>
          <a
            href="/prompt-library"
            className={`font-medium hover:text-indigo-500 transition-colors flex items-center ${currentPage === 'prompt-library' ? 'text-indigo-500' : ''}`}
          >
            <FileText className="mr-1" size={16} />
            提示词库
          </a>
          {isAuthenticated && user?.role === 'admin' && (
            <a
              href="/admin/dashboard"
              className={`font-medium hover:text-indigo-500 transition-colors flex items-center ${currentPage === 'admin' ? 'text-indigo-500' : ''}`}
            >
              <Settings className="mr-1" size={16} />
              管理后台
            </a>
          )}
          {currentPage === 'home' && (
            <button className="font-medium hover:text-indigo-500 transition-colors flex items-center">
              <Search className="mr-1" size={16} />
              快捷提问
            </button>
          )}
        </nav>

        {/* 右侧操作区 */}
        <div className="flex items-center space-x-4">
          {/* 主题切换按钮 */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-full ${isDark ? 'bg-gray-800 text-yellow-300' : 'bg-gray-100 text-gray-700'} hover:opacity-80 transition-opacity`}
            aria-label="切换主题"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* 用户操作按钮 */}
          {isAuthenticated ? (
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
                  <User size={16} />
                </div>
                <span className="text-sm font-medium hidden sm:block">
                  {user?.username || '用户'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className={`p-2 rounded-full ${isDark ? 'bg-gray-800' : 'bg-gray-100'} hover:opacity-80 transition-opacity`}
                aria-label="登出"
                title="登出"
              >
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigate('/login')}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
              >
                <User size={16} />
                <span>登录</span>
              </button>
              <button
                onClick={() => navigate('/login', { state: { adminMode: true } })}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all flex items-center space-x-2 shadow-md"
                title="管理员入口 - 管理API和系统设置"
              >
                <Shield size={16} />
                <span className="hidden sm:inline">管理员</span>
              </button>
            </div>
          )}

          {/* 移动端菜单按钮 */}
          <button
            className="md:hidden p-2 rounded-full"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="菜单"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* 移动端导航菜单 */}
      {isMenuOpen && (
        <motion.nav
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className={`md:hidden ${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border-t`}
        >
          <div className="container mx-auto px-4 py-3 flex flex-col space-y-3">
            <a
              href="/"
              className="py-2 font-medium hover:text-indigo-500 transition-colors"
            >
              首页
            </a>
            <a
              href="/batch-title"
              className="py-2 font-medium hover:text-indigo-500 transition-colors flex items-center"
            >
              <Layers className="mr-1" size={16} />
              标题文案
            </a>
            <a
              href="/ai-chat"
              className="py-2 font-medium hover:text-indigo-500 transition-colors flex items-center"
            >
              <MessageSquare className="mr-1" size={16} />
              提示词
            </a>
            <a
              href="/prompt-library"
              className="py-2 font-medium hover:text-indigo-500 transition-colors flex items-center"
            >
              <FileText className="mr-1" size={16} />
              提示词库
            </a>
            {isAuthenticated && user?.role === 'admin' && (
              <a
                href="/admin/dashboard"
                className="py-2 font-medium hover:text-indigo-500 transition-colors flex items-center"
              >
                <Settings className="mr-1" size={16} />
                管理后台
              </a>
            )}
            {currentPage === 'home' && (
              <button className="py-2 font-medium hover:text-indigo-500 transition-colors flex items-center w-full justify-start">
                <Search className="mr-1" size={16} />
                快捷提问
              </button>
            )}
            {/* 未登录时显示管理员入口 */}
            {!isAuthenticated && (
              <button
                onClick={() => navigate('/login', { state: { adminMode: true } })}
                className="py-2 px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all flex items-center space-x-2"
              >
                <Shield className="mr-1" size={16} />
                <span>管理员入口</span>
              </button>
            )}
          </div>
        </motion.nav>
      )}
    </header>
  );
};

export default NavigationBar;
