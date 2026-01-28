import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/authContext';
import { toast } from 'sonner';
import {
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  LogOut,
  RefreshCw,
  Search,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  TrendingUp,
  Activity,
  BarChart3,
  Shield,
  ChevronRight,
  Home,
  Plus,
  Filter,
  ArrowLeft,
  Key,
  Cloud,
  Server,
  Database
} from 'lucide-react';
import { authService } from '../services/authService';
import NavigationBar from '../components/NavigationBar';
import ApiInterfaceManager from '../components/ApiInterfaceManager';
import CloudManager from '../components/CloudManager';
import ContentManager from '../components/ContentManager';

// 用户类型定义
interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
  isActive: boolean;
  createdAt: string;
}

// 提示词类型定义
interface Prompt {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  userId: string | null;
  isPublic: boolean;
  usageCount: number;
  likes: number;
  isActive: boolean;
  createdAt: string;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, state, logout } = useAuth();
  const isAuthenticated = state?.isAuthenticated || false;
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'prompts' | 'api-config' | 'cloud' | 'content' | 'title-config'>('overview');

  // 用户管理状态
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userSearch, setUserSearch] = useState('');

  // 提示词管理状态
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loadingPrompts, setLoadingPrompts] = useState(false);
  const [promptSearch, setPromptSearch] = useState('');
  const [promptFilter, setPromptFilter] = useState<'all' | 'public' | 'private' | 'system'>('all');

  // 统计数据
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPrompts: 0,
    publicPrompts: 0,
    systemPrompts: 0,
    totalUsage: 0
  });

  // 标题文案配置状态
  const [titleConfig, setTitleConfig] = useState({
    platforms: [] as Array<{ id: string; name: string; color: string; icon: string; isActive: boolean }>,
    tones: [] as Array<{ id: string; label: string; icon: string; isActive: boolean }>
  });
  const [loadingTitleConfig, setLoadingTitleConfig] = useState(false);
  const [savingTitleConfig, setSavingTitleConfig] = useState(false);
  const [editingPlatform, setEditingPlatform] = useState<string | null>(null);
  const [editingTone, setEditingTone] = useState<string | null>(null);

  // 加载用户列表
  const loadUsers = async () => {
    try {
      setLoadingUsers(true);
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setUsers(data.users);
        setStats(prev => ({ ...prev, totalUsers: data.users.length }));
      }
    } catch (error) {
      console.error('加载用户列表失败:', error);
      toast.error('加载用户列表失败');
    } finally {
      setLoadingUsers(false);
    }
  };

  // 加载提示词列表
  const loadPrompts = async () => {
    try {
      console.log('[loadPrompts] 开始加载提示词列表');
      setLoadingPrompts(true);
      const token = localStorage.getItem('auth_token');
      console.log('[loadPrompts] Token:', token ? `${token.substring(0, 20)}...` : 'null');
      
      const response = await fetch('/api/admin/prompts', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('[loadPrompts] Response status:', response.status);
      const data = await response.json();
      console.log('[loadPrompts] Response data:', data);
      
      if (data.success) {
        console.log('✅ 加载提示词列表成功，数量:', data.prompts.length);
        setPrompts(data.prompts);
        setStats(prev => ({
          ...prev,
          totalPrompts: data.prompts.length,
          publicPrompts: data.prompts.filter((p: Prompt) => p.isPublic).length,
          systemPrompts: data.prompts.filter((p: Prompt) => p.userId === null).length,
          totalUsage: data.prompts.reduce((sum: number, p: Prompt) => sum + p.usageCount, 0)
        }));
      } else {
        console.error('❌ 加载提示词列表失败:', data);
        toast.error('加载提示词列表失败');
      }
    } catch (error) {
      console.error('❌ 加载提示词列表异常:', error);
      toast.error('加载提示词列表失败');
    } finally {
      setLoadingPrompts(false);
    }
  };

  useEffect(() => {
    console.log('useEffect triggered, activeTab:', activeTab, 'isAuthenticated:', isAuthenticated, 'user:', user);
    if (!isAuthenticated || user?.role !== 'admin') {
      toast.error('需要管理员权限');
      navigate('/login');
      return;
    }

    if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'prompts') {
      loadPrompts();
    } else if (activeTab === 'overview') {
      loadUsers();
      loadPrompts();
    } else if (activeTab === 'title-config') {
      loadTitleConfig();
    }
  }, [activeTab, isAuthenticated, user, navigate]);

  // 切换用户状态
  const toggleUserStatus = async (userId: string, isActive: boolean) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: !isActive })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('用户状态已更新');
        loadUsers();
      }
    } catch (error) {
      console.error('更新用户状态失败:', error);
      toast.error('更新用户状态失败');
    }
  };

  // 删除用户
  const deleteUser = async (userId: string) => {
    if (!confirm('确定要删除这个用户吗？此操作不可恢复。')) return;

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('用户已删除');
        loadUsers();
      }
    } catch (error) {
      console.error('删除用户失败:', error);
      toast.error('删除用户失败');
    }
  };

  // 切换提示词状态
  const togglePromptStatus = async (promptId: string, isActive: boolean) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/prompts/${promptId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: !isActive })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('提示词状态已更新');
        loadPrompts();
      }
    } catch (error) {
      console.error('更新提示词状态失败:', error);
      toast.error('更新提示词状态失败');
    }
  };

  // 删除提示词
  const deletePrompt = async (promptId: string) => {
    if (!confirm('确定要删除这个提示词吗？')) return;

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/prompts/${promptId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('提示词已删除');
        loadPrompts();
      }
    } catch (error) {
      console.error('删除提示词失败:', error);
      toast.error('删除提示词失败');
    }
  };

  // 加载标题文案配置
  const loadTitleConfig = async () => {
    try {
      console.log('[loadTitleConfig] 开始加载标题文案配置');
      setLoadingTitleConfig(true);
      const token = localStorage.getItem('auth_token');
      console.log('[loadTitleConfig] Token:', token ? `${token.substring(0, 20)}...` : 'null');
      
      const response = await fetch('/api/admin/title-config', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('[loadTitleConfig] Response status:', response.status);
      const data = await response.json();
      console.log('[loadTitleConfig] Response data:', data);
      
      if (data.success) {
        console.log('✅ 加载标题文案配置成功，平台数量:', data.config.platforms?.length, '风格数量:', data.config.tones?.length);
        setTitleConfig(data.config);
      } else {
        console.error('❌ 加载标题文案配置失败:', data);
        toast.error('加载标题文案配置失败');
      }
    } catch (error) {
      console.error('❌ 加载标题文案配置异常:', error);
      toast.error('加载标题文案配置失败');
    } finally {
      setLoadingTitleConfig(false);
    }
  };

  // 保存标题文案配置
  const saveTitleConfig = async () => {
    try {
      setSavingTitleConfig(true);
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/admin/title-config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(titleConfig)
      });
      const data = await response.json();
      if (data.success) {
        toast.success('标题文案配置保存成功');
      } else {
        toast.error('保存失败');
      }
    } catch (error) {
      console.error('保存标题文案配置失败:', error);
      toast.error('保存标题文案配置失败');
    } finally {
      setSavingTitleConfig(false);
    }
  };

  // 更新平台配置
  const updatePlatform = (index: number, field: string, value: any) => {
    const newPlatforms = [...titleConfig.platforms];
    newPlatforms[index] = { ...newPlatforms[index], [field]: value };
    setTitleConfig(prev => ({ ...prev, platforms: newPlatforms }));
  };

  // 添加新平台
  const addPlatform = () => {
    const newPlatform = {
      id: `platform-${Date.now()}`,
      name: '新平台',
      color: 'bg-gray-500',
      icon: '📌',
      isActive: true
    };
    setTitleConfig(prev => ({ ...prev, platforms: [...prev.platforms, newPlatform] }));
    setEditingPlatform(newPlatform.id);
  };

  // 删除平台
  const deletePlatform = (id: string) => {
    if (!confirm('确定要删除这个平台吗？')) return;
    setTitleConfig(prev => ({
      ...prev,
      platforms: prev.platforms.filter(p => p.id !== id)
    }));
    toast.success('平台已删除');
  };

  // 更新风格配置
  const updateTone = (index: number, field: string, value: any) => {
    const newTones = [...titleConfig.tones];
    newTones[index] = { ...newTones[index], [field]: value };
    setTitleConfig(prev => ({ ...prev, tones: newTones }));
  };

  // 添加新风格
  const addTone = () => {
    const newTone = {
      id: `tone-${Date.now()}`,
      label: '新风格',
      icon: '✨',
      isActive: true
    };
    setTitleConfig(prev => ({ ...prev, tones: [...prev.tones, newTone] }));
    setEditingTone(newTone.id);
  };

  // 删除风格
  const deleteTone = (id: string) => {
    if (!confirm('确定要删除这个风格吗？')) return;
    setTitleConfig(prev => ({
      ...prev,
      tones: prev.tones.filter(t => t.id !== id)
    }));
    toast.success('风格已删除');
  };

  // 登出
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // 过滤用户
  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  // 过滤提示词
  const filteredPrompts = prompts.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(promptSearch.toLowerCase()) ||
                         p.content.toLowerCase().includes(promptSearch.toLowerCase());
    const matchesFilter = promptFilter === 'all' ||
                         (promptFilter === 'public' && p.isPublic) ||
                         (promptFilter === 'private' && !p.isPublic) ||
                         (promptFilter === 'system' && p.userId === null);
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* 顶部导航栏 - 固定定位 */}
      <nav className="bg-slate-900/50 backdrop-blur-sm border-b border-white/10 fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/home')}
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                title="返回首页"
              >
                <Home size={20} />
              </button>
              <Shield className="w-8 h-8 text-purple-500" />
              <h1 className="text-xl font-bold text-white">管理后台</h1>
              <span className="px-2 py-1 bg-purple-600/30 text-purple-300 text-xs rounded-full">
                {user?.username}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600/20 text-red-400 rounded-lg hover:bg-red-600/30 transition-colors"
            >
              <LogOut size={18} />
              <span>退出登录</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-8">
        {/* 统计卡片 */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 backdrop-blur-sm rounded-xl p-6 border border-blue-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-300 text-sm">总用户数</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.totalUsers}</p>
                </div>
                <div className="p-3 bg-blue-600/30 rounded-lg">
                  <Users size={24} className="text-blue-400" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 backdrop-blur-sm rounded-xl p-6 border border-purple-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-300 text-sm">总提示词</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.totalPrompts}</p>
                </div>
                <div className="p-3 bg-purple-600/30 rounded-lg">
                  <FileText size={24} className="text-purple-400" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-600/20 to-green-800/20 backdrop-blur-sm rounded-xl p-6 border border-green-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-300 text-sm">公开提示词</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.publicPrompts}</p>
                </div>
                <div className="p-3 bg-green-600/30 rounded-lg">
                  <Eye size={24} className="text-green-400" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-orange-600/20 to-orange-800/20 backdrop-blur-sm rounded-xl p-6 border border-orange-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-300 text-sm">系统提示词</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.systemPrompts}</p>
                </div>
                <div className="p-3 bg-orange-600/30 rounded-lg">
                  <Settings size={24} className="text-orange-400" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-pink-600/20 to-pink-800/20 backdrop-blur-sm rounded-xl p-6 border border-pink-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-pink-300 text-sm">总使用次数</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.totalUsage}</p>
                </div>
                <div className="p-3 bg-pink-600/30 rounded-lg">
                  <TrendingUp size={24} className="text-pink-400" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 标签导航 */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4 py-2 md:px-6 md:py-3 rounded-xl font-medium transition-all ${
              activeTab === 'overview'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                : 'bg-slate-800/50 text-gray-400 hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard size={18} />
            <span>概览</span>
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-4 py-2 md:px-6 md:py-3 rounded-xl font-medium transition-all ${
              activeTab === 'users'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'bg-slate-800/50 text-gray-400 hover:bg-slate-800'
            }`}
          >
            <Users size={18} />
            <span>用户管理</span>
          </button>
          <button
            onClick={() => setActiveTab('prompts')}
            className={`flex items-center gap-2 px-4 py-2 md:px-6 md:py-3 rounded-xl font-medium transition-all ${
              activeTab === 'prompts'
                ? 'bg-green-600 text-white shadow-lg shadow-green-600/30'
                : 'bg-slate-800/50 text-gray-400 hover:bg-slate-800'
            }`}
          >
            <FileText size={18} />
            <span>提示词管理</span>
          </button>
          <button
            onClick={() => setActiveTab('api-config')}
            className={`flex items-center gap-2 px-4 py-2 md:px-6 md:py-3 rounded-xl font-medium transition-all ${
              activeTab === 'api-config'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-800/50 text-gray-400 hover:bg-slate-800'
            }`}
          >
            <Key size={18} />
            <span>API配置</span>
          </button>
          <button
            onClick={() => setActiveTab('cloud')}
            className={`flex items-center gap-2 px-4 py-2 md:px-6 md:py-3 rounded-xl font-medium transition-all ${
              activeTab === 'cloud'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                : 'bg-slate-800/50 text-gray-400 hover:bg-slate-800'
            }`}
          >
            <Cloud size={18} />
            <span>云管理</span>
          </button>
          <button
            onClick={() => setActiveTab('content')}
            className={`flex items-center gap-2 px-4 py-2 md:px-6 md:py-3 rounded-xl font-medium transition-all ${
              activeTab === 'content'
                ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/30'
                : 'bg-slate-800/50 text-gray-400 hover:bg-slate-800'
            }`}
          >
            <Database size={18} />
            <span>内容管理</span>
          </button>
          <button
            onClick={() => setActiveTab('title-config')}
            className={`flex items-center gap-2 px-4 py-2 md:px-6 md:py-3 rounded-xl font-medium transition-all ${
              activeTab === 'title-config'
                ? 'bg-teal-600 text-white shadow-lg shadow-teal-600/30'
                : 'bg-slate-800/50 text-gray-400 hover:bg-slate-800'
            }`}
          >
            <Settings size={18} />
            <span>标题文案配置</span>
          </button>
        </div>

        {/* 内容区域 */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-white/10">
          {activeTab === 'users' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">用户管理</h2>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      placeholder="搜索用户..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="pl-10 pr-4 py-2 bg-slate-700/50 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    onClick={loadUsers}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <RefreshCw size={18} />
                    <span>刷新</span>
                  </button>
                </div>
              </div>

              {loadingUsers ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-400 mt-4">加载中...</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-4 px-4 text-gray-300 font-medium">用户名</th>
                        <th className="text-left py-4 px-4 text-gray-300 font-medium">邮箱</th>
                        <th className="text-left py-4 px-4 text-gray-300 font-medium">角色</th>
                        <th className="text-left py-4 px-4 text-gray-300 font-medium">状态</th>
                        <th className="text-left py-4 px-4 text-gray-300 font-medium">注册时间</th>
                        <th className="text-right py-4 px-4 text-gray-300 font-medium">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map(u => (
                        <tr key={u.id} className="border-b border-white/5 hover:bg-white/5">
                          <td className="py-4 px-4 text-white font-medium">{u.username}</td>
                          <td className="py-4 px-4 text-gray-400">{u.email}</td>
                          <td className="py-4 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              u.role === 'admin' ? 'bg-purple-600/30 text-purple-300' : 'bg-blue-600/30 text-blue-300'
                            }`}>
                              {u.role === 'admin' ? '管理员' : '普通用户'}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              u.isActive ? 'bg-green-600/30 text-green-300' : 'bg-red-600/30 text-red-300'
                            }`}>
                              {u.isActive ? '活跃' : '禁用'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-gray-400">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <button
                              onClick={() => toggleUserStatus(u.id, u.isActive)}
                              className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-600/20 rounded-lg transition-colors"
                              title={u.isActive ? '禁用用户' : '启用用户'}
                            >
                              {u.isActive ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                            <button
                              onClick={() => deleteUser(u.id)}
                              className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-600/20 rounded-lg transition-colors ml-2"
                              title="删除用户"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredUsers.length === 0 && (
                    <div className="text-center py-12 text-gray-400">没有找到匹配的用户</div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'prompts' && (
            <div className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <h2 className="text-2xl font-bold text-white">提示词管理</h2>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      placeholder="搜索提示词..."
                      value={promptSearch}
                      onChange={(e) => setPromptSearch(e.target.value)}
                      className="pl-10 pr-4 py-2 bg-slate-700/50 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <select
                    value={promptFilter}
                    onChange={(e) => setPromptFilter(e.target.value as any)}
                    className="px-4 py-2 bg-slate-700/50 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="all">全部</option>
                    <option value="public">公开</option>
                    <option value="private">私有</option>
                    <option value="system">系统</option>
                  </select>
                  <button
                    onClick={loadPrompts}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <RefreshCw size={18} />
                    <span>刷新</span>
                  </button>
                </div>
              </div>

              {loadingPrompts ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                  <p className="text-gray-400 mt-4">加载中...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredPrompts.map(p => (
                    <div key={p.id} className="bg-slate-700/30 rounded-lg p-6 border border-white/5 hover:border-white/10 transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold text-white">{p.title}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              p.isPublic ? 'bg-green-600/30 text-green-300' : 'bg-blue-600/30 text-blue-300'
                            }`}>
                              {p.isPublic ? '公开' : '私有'}
                            </span>
                            {p.userId === null && (
                              <span className="px-2 py-1 rounded-full text-xs bg-orange-600/30 text-orange-300">
                                系统
                              </span>
                            )}
                            {!p.isActive && (
                              <span className="px-2 py-1 rounded-full text-xs bg-red-600/30 text-red-300">
                                已禁用
                              </span>
                            )}
                          </div>
                          <p className="text-gray-400 mb-3 line-clamp-2">{p.content}</p>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span>使用: {p.usageCount}</span>
                            <span>点赞: {p.likes}</span>
                            <span>分类: {p.category}</span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => navigate(`/prompt-library`)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <Edit size={14} />
                            <span>编辑</span>
                          </button>
                          <button
                            onClick={() => togglePromptStatus(p.id, p.isActive)}
                            className={`flex items-center justify-center gap-2 px-3 py-1.5 text-sm rounded-lg transition-colors ${
                              p.isActive
                                ? 'bg-yellow-600/20 text-yellow-400 hover:bg-yellow-600/30'
                                : 'bg-green-600/20 text-green-400 hover:bg-green-600/30'
                            }`}
                          >
                            {p.isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                          <button
                            onClick={() => deletePrompt(p.id)}
                            className="flex items-center justify-center gap-2 px-3 py-1.5 bg-red-600/20 text-red-400 text-sm rounded-lg hover:bg-red-600/30 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {filteredPrompts.length === 0 && (
                    <div className="text-center py-12 text-gray-400">没有找到匹配的提示词</div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'api-config' && (
            <div className="p-6">
              <ApiInterfaceManager />
            </div>
          )}

          {activeTab === 'cloud' && (
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-6">云算力管理</h2>
              <CloudManager />
            </div>
          )}

          {activeTab === 'content' && (
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-6">内容管理</h2>
              <ContentManager />
            </div>
          )}

          {activeTab === 'title-config' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">标题文案配置</h2>
                <button
                  onClick={saveTitleConfig}
                  disabled={savingTitleConfig}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {savingTitleConfig ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>保存中...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw size={18} />
                      <span>保存配置</span>
                    </>
                  )}
                </button>
              </div>

              {loadingTitleConfig ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto"></div>
                  <p className="text-gray-400 mt-4">加载中...</p>
                </div>
              ) : (
                <div className="space-y-8">
                  {/* 平台配置 */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                        <LayoutDashboard size={20} className="text-teal-400" />
                        目标平台配置
                      </h3>
                      <button
                        onClick={addPlatform}
                        className="flex items-center gap-2 px-3 py-1.5 bg-teal-600 text-white text-sm rounded-lg hover:bg-teal-700 transition-colors"
                      >
                        <Plus size={16} />
                        <span>添加平台</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {titleConfig.platforms.map((platform, index) => (
                        <div
                          key={platform.id}
                          className={`bg-slate-700/30 rounded-lg p-4 border ${editingPlatform === platform.id ? 'border-teal-500' : 'border-white/5'} transition-all`}
                        >
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">{platform.icon}</span>
                              {editingPlatform === platform.id ? (
                                <input
                                  type="text"
                                  value={platform.name}
                                  onChange={(e) => updatePlatform(index, 'name', e.target.value)}
                                  className="bg-slate-600/50 border border-white/10 rounded px-2 py-1 text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                                  autoFocus
                                />
                              ) : (
                                <span className="font-semibold text-white">{platform.name}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setEditingPlatform(editingPlatform === platform.id ? null : platform.id)}
                                className="p-1.5 text-gray-400 hover:text-teal-400 hover:bg-teal-600/20 rounded transition-colors"
                                title="编辑"
                              >
                                <Edit size={14} />
                              </button>
                              <button
                                onClick={() => updatePlatform(index, 'isActive', !platform.isActive)}
                                className={`p-1.5 rounded transition-colors ${platform.isActive ? 'text-green-400' : 'text-gray-400'}`}
                                title={platform.isActive ? '停用' : '启用'}
                              >
                                {platform.isActive ? <Eye size={14} /> : <EyeOff size={14} />}
                              </button>
                              <button
                                onClick={() => deletePlatform(platform.id)}
                                className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-600/20 rounded transition-colors"
                                title="删除"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                          {editingPlatform === platform.id && (
                            <div className="space-y-3">
                              <div>
                                <label className="block text-sm text-gray-400 mb-1">图标</label>
                                <input
                                  type="text"
                                  value={platform.icon}
                                  onChange={(e) => updatePlatform(index, 'icon', e.target.value)}
                                  className="w-full bg-slate-600/50 border border-white/10 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                                />
                              </div>
                              <div>
                                <label className="block text-sm text-gray-400 mb-1">颜色类</label>
                                <select
                                  value={platform.color}
                                  onChange={(e) => updatePlatform(index, 'color', e.target.value)}
                                  className="w-full bg-slate-600/50 border border-white/10 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                                >
                                  <option value="bg-pink-500">粉色</option>
                                  <option value="bg-red-500">红色</option>
                                  <option value="bg-blue-500">蓝色</option>
                                  <option value="bg-orange-500">橙色</option>
                                  <option value="bg-blue-600">深蓝色</option>
                                  <option value="bg-pink-600">深粉色</option>
                                  <option value="bg-purple-500">紫色</option>
                                  <option value="bg-green-500">绿色</option>
                                  <option value="bg-yellow-500">黄色</option>
                                  <option value="bg-gray-500">灰色</option>
                                </select>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 风格配置 */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                        <FileText size={20} className="text-teal-400" />
                        风格设置配置
                      </h3>
                      <button
                        onClick={addTone}
                        className="flex items-center gap-2 px-3 py-1.5 bg-teal-600 text-white text-sm rounded-lg hover:bg-teal-700 transition-colors"
                      >
                        <Plus size={16} />
                        <span>添加风格</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {titleConfig.tones.map((tone, index) => (
                        <div
                          key={tone.id}
                          className={`bg-slate-700/30 rounded-lg p-4 border ${editingTone === tone.id ? 'border-teal-500' : 'border-white/5'} transition-all`}
                        >
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">{tone.icon}</span>
                              {editingTone === tone.id ? (
                                <input
                                  type="text"
                                  value={tone.label}
                                  onChange={(e) => updateTone(index, 'label', e.target.value)}
                                  className="bg-slate-600/50 border border-white/10 rounded px-2 py-1 text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                                  autoFocus
                                />
                              ) : (
                                <span className="font-semibold text-white">{tone.label}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setEditingTone(editingTone === tone.id ? null : tone.id)}
                                className="p-1.5 text-gray-400 hover:text-teal-400 hover:bg-teal-600/20 rounded transition-colors"
                                title="编辑"
                              >
                                <Edit size={14} />
                              </button>
                              <button
                                onClick={() => updateTone(index, 'isActive', !tone.isActive)}
                                className={`p-1.5 rounded transition-colors ${tone.isActive ? 'text-green-400' : 'text-gray-400'}`}
                                title={tone.isActive ? '停用' : '启用'}
                              >
                                {tone.isActive ? <Eye size={14} /> : <EyeOff size={14} />}
                              </button>
                              <button
                                onClick={() => deleteTone(tone.id)}
                                className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-600/20 rounded transition-colors"
                                title="删除"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                          {editingTone === tone.id && (
                            <div>
                              <label className="block text-sm text-gray-400 mb-1">图标</label>
                              <input
                                type="text"
                                value={tone.icon}
                                onChange={(e) => updateTone(index, 'icon', e.target.value)}
                                className="w-full bg-slate-600/50 border border-white/10 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-6">系统概览</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-700/30 rounded-lg p-6 border border-white/5">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Activity size={20} className="text-purple-400" />
                    最近注册用户
                  </h3>
                  <div className="space-y-3">
                    {users.slice(0, 5).map(u => (
                      <div key={u.id} className="flex items-center justify-between py-2 border-b border-white/5">
                        <span className="text-white">{u.username}</span>
                        <span className="text-gray-400 text-sm">{new Date(u.createdAt).toLocaleDateString()}</span>
                      </div>
                    ))}
                    {users.length === 0 && (
                      <p className="text-gray-400 text-center py-4">暂无用户</p>
                    )}
                  </div>
                </div>
                <div className="bg-slate-700/30 rounded-lg p-6 border border-white/5">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <BarChart3 size={20} className="text-green-400" />
                    最受欢迎的提示词
                  </h3>
                  <div className="space-y-3">
                    {prompts
                      .sort((a, b) => b.usageCount - a.usageCount)
                      .slice(0, 5)
                      .map(p => (
                        <div key={p.id} className="flex items-center justify-between py-2 border-b border-white/5">
                          <span className="text-white truncate flex-1">{p.title}</span>
                          <span className="text-gray-400 text-sm ml-4">{p.usageCount} 次使用</span>
                        </div>
                      ))}
                    {prompts.length === 0 && (
                      <p className="text-gray-400 text-center py-4">暂无提示词</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
