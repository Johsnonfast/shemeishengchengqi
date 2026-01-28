import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  Settings,
  Users,
  Zap,
  FileText,
  MessageSquare,
  Globe,
  Activity,
  LogOut,
  Menu,
  X,
  Shield,
  Cloud,
  Database,
  BarChart3,
  Eye,
  EyeOff,
  User as UserIcon
} from 'lucide-react';
import ContentManager from '../components/ContentManager';
import CloudManager from '../components/CloudManager';
import ApiConfigManager from '../components/ApiConfigManager';
import { useAuth } from '../contexts/authContext';
import { useNavigate } from 'react-router-dom';

type ActiveTab = 'api' | 'cloud' | 'content' | 'analytics' | 'users' | 'profile';

const AdminPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ActiveTab>('api');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const menuItems = [
    {
      id: 'api' as ActiveTab,
      label: 'API配置',
      icon: Settings,
      description: '管理AI模型API密钥和配置'
    },
    {
      id: 'cloud' as ActiveTab,
      label: '云算力接入',
      icon: Cloud,
      description: '管理云算力提供商和服务'
    },
    {
      id: 'content' as ActiveTab,
      label: '内容管理',
      icon: FileText,
      description: '管理网站页面内容和文案'
    },
    {
      id: 'analytics' as ActiveTab,
      label: '数据分析',
      icon: BarChart3,
      description: '查看平台使用数据和分析'
    },
    {
      id: 'users' as ActiveTab,
      label: '用户管理',
      icon: Users,
      description: '管理平台用户和权限'
    },
    {
      id: 'profile' as ActiveTab,
      label: '个人资料',
      icon: UserIcon,
      description: '管理个人信息和修改密码'
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'api':
        return <ApiConfigManager />;
      case 'cloud':
        return <CloudManager />;
      case 'content':
        return <ContentManager />;
      case 'analytics':
        return (
          <div className="text-center py-12">
            <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">数据分析</h3>
            <p className="text-gray-600">数据分析功能正在开发中...</p>
          </div>
        );
      case 'users':
        return (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">用户管理</h3>
            <p className="text-gray-600">用户管理功能正在开发中...</p>
          </div>
        );
      case 'profile':
        return <UserProfile user={user} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
        {/* 头部 */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-bold text-gray-900">电商生图网站 - 管理后台</h1>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                    <UserIcon className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="hidden sm:block">
                    <div className="text-sm font-medium text-gray-900">
                      {user?.username}
                    </div>
                    <div className="text-xs text-gray-500">
                      {user?.role === 'admin' ? '管理员' : '用户'}
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  退出登录
                </button>
                
                {/* 移动端菜单按钮 */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
                >
                  {mobileMenuOpen ? (
                    <X className="w-6 h-6" />
                  ) : (
                    <Menu className="w-6 h-6" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row gap-8">
            {/* 侧边栏 */}
            <aside className={`
              md:w-64 flex-shrink-0
              ${mobileMenuOpen ? 'block' : 'hidden'}
              md:block
            `}>
              <nav className="space-y-2">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.button
                      key={item.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`
                        w-full flex items-center px-4 py-3 text-left rounded-lg transition-all
                        ${activeTab === item.id
                          ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-500'
                          : 'text-gray-700 hover:bg-gray-100'
                        }
                      `}
                    >
                      <Icon className="w-5 h-5 mr-3" />
                      <div className="flex-1">
                        <div className="font-medium">{item.label}</div>
                        <div className="text-sm text-gray-500 mt-1">
                          {item.description}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </nav>

              {/* 系统状态 */}
              <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-medium text-gray-900 mb-3">系统状态</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">API状态</span>
                    <span className="flex items-center text-green-600">
                      <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                      正常
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">数据库</span>
                    <span className="flex items-center text-green-600">
                      <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                      连接
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">在线用户</span>
                    <span className="text-gray-900">1</span>
                  </div>
                </div>
              </div>
            </aside>

            {/* 主内容区 */}
            <main className="flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
                >
                  {renderTabContent()}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
      </div>
    );
  };

// 用户资料组件
interface UserProfileProps {
  user: any;
}

const UserProfile: React.FC<UserProfileProps> = ({ user }) => {
  const { changePassword } = useAuth();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('两次输入的密码不一致');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      toast.error('新密码长度至少8位');
      return;
    }

    setIsLoading(true);
    try {
      const success = await changePassword(passwordData.oldPassword, passwordData.newPassword);
      if (success) {
        setShowPasswordForm(false);
        setPasswordData({
          oldPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">个人资料</h2>
        
        {/* 基本信息 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">用户名</label>
              <div className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
                {user?.username}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">邮箱</label>
              <div className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
                {user?.email}
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">角色</label>
              <div className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
                {user?.role === 'admin' ? '管理员' : '普通用户'}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">注册时间</label>
              <div className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '未知'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 修改密码 */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">修改密码</h3>
          {!showPasswordForm && (
            <button
              onClick={() => setShowPasswordForm(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
            >
              修改密码
            </button>
          )}
        </div>

        <AnimatePresence>
          {showPasswordForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-gray-50 p-6 rounded-lg"
            >
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">原密码</label>
                  <input
                    type="password"
                    value={passwordData.oldPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, oldPassword: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">新密码</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">确认新密码</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  />
                </div>
                
                <div className="flex space-x-3">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                  >
                    {isLoading ? '修改中...' : '确认修改'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordForm(false);
                      setPasswordData({
                        oldPassword: '',
                        newPassword: '',
                        confirmPassword: ''
                      });
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    取消
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminPage;