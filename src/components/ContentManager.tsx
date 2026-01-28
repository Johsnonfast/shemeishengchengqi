import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  Settings,
  Edit3,
  Save,
  X,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Globe,
  Type,
  FileText,
  Hash,
  MessageSquare,
  Layout,
  Zap,
  Cloud,
  Server,
  Key,
  TrendingUp,
  Activity,
  DollarSign,
  TestTube,
  ExternalLink
} from 'lucide-react';
import { 
  PageContent, 
  CloudProvider, 
  contentManagementService,
  useContentManagement 
} from '../services/contentManagementService';

const TYPE_ICONS = {
  title: <Type className="w-4 h-4" />,
  description: <FileText className="w-4 h-4" />,
  text: <MessageSquare className="w-4 h-4" />,
  button: <Hash className="w-4 h-4" />,
  placeholder: <Layout className="w-4 h-4" />
};

const PROVIDER_TYPES = {
  openai: { name: 'OpenAI', color: 'bg-green-500', icon: '🤖' },
  anthropic: { name: 'Anthropic', color: 'bg-purple-500', icon: '🧠' },
  google: { name: 'Google', color: 'bg-blue-500', icon: '🔍' },
  azure: { name: 'Azure', color: 'bg-cyan-500', icon: '☁️' },
  aws: { name: 'AWS', color: 'bg-orange-500', icon: '🔧' },
  custom: { name: '自定义', color: 'bg-gray-500', icon: '⚙️' }
};

const ContentManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'content' | 'cloud'>('content');
  const [pageContents, setPageContents] = useState<PageContent[]>([]);
  const [cloudProviders, setCloudProviders] = useState<CloudProvider[]>([]);
  const [editingContent, setEditingContent] = useState<PageContent | null>(null);
  const [editingProvider, setEditingProvider] = useState<CloudProvider | null>(null);
  const [selectedPage, setSelectedPage] = useState<string>('all');
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [showApiKeys, setShowApiKeys] = useState<{ [key: string]: boolean }>({});

  const { loading, error, getContents, updateContent, getProviders, testProvider } = useContentManagement();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const contents = await getContents(selectedPage === 'all' ? undefined : selectedPage);
      const providers = await getProviders();
      setPageContents(contents);
      setCloudProviders(providers);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  useEffect(() => {
    if (activeTab === 'content') {
      loadData();
    } else {
      loadProviders();
    }
  }, [activeTab, selectedPage]);

  const loadProviders = async () => {
    try {
      const providers = await getProviders();
      setCloudProviders(providers);
    } catch (error) {
      console.error('Failed to load providers:', error);
    }
  };

  const handleUpdateContent = async (content: PageContent) => {
    try {
      const updated = await updateContent(content.id, content);
      setPageContents(prev => 
        prev.map(item => item.id === content.id ? updated : item)
      );
      setEditingContent(null);
      toast.success('内容更新成功');
    } catch (error) {
      toast.error('更新失败');
    }
  };

  const handleTestProvider = async (providerId: string) => {
    setTestingProvider(providerId);
    try {
      const result = await testProvider(providerId);
      if (result.success) {
        toast.success('提供商连接测试成功');
        loadProviders();
      } else {
        toast.error(`测试失败: ${result.error}`);
      }
    } catch (error) {
      toast.error('测试失败');
    } finally {
      setTestingProvider(null);
    }
  };

  const toggleApiKeyVisibility = (providerId: string) => {
    setShowApiKeys(prev => ({
      ...prev,
      [providerId]: !prev[providerId]
    }));
  };

  const pages = [...new Set(pageContents.map(content => content.page))];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* 标题 */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            内容管理中心
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            管理页面内容和云服务配置
          </p>
        </div>
      </motion.div>

      {/* 标签页 */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('content')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md transition-all ${
            activeTab === 'content'
              ? 'bg-white dark:bg-gray-700 text-purple-600 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
          }`}
        >
          <Layout className="w-4 h-4" />
          页面内容
        </button>
        <button
          onClick={() => setActiveTab('cloud')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md transition-all ${
            activeTab === 'cloud'
              ? 'bg-white dark:bg-gray-700 text-purple-600 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
          }`}
        >
          <Cloud className="w-4 h-4" />
          云算力服务
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'content' ? (
          <motion.div
            key="content"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            {/* 页面过滤器 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium">页面:</label>
                <select
                  value={selectedPage}
                  onChange={(e) => setSelectedPage(e.target.value)}
                  className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="all">所有页面</option>
                  <option value="home">首页</option>
                  <option value="ai-chat">AI聊天</option>
                  <option value="admin">管理页面</option>
                  <option value="batch-title">标题文案</option>
                </select>
              </div>
            </div>

            {/* 内容列表 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-600" />
                  页面内容管理
                </h2>
              </div>

              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {pageContents.map((content) => (
                  <div key={content.id} className="p-6">
                    {editingContent?.id === content.id ? (
                      // 编辑模式
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-4"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">页面</label>
                            <input
                              type="text"
                              value={editingContent.page}
                              onChange={(e) => setEditingContent({
                                ...editingContent,
                                page: e.target.value
                              })}
                              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">区域</label>
                            <input
                              type="text"
                              value={editingContent.section}
                              onChange={(e) => setEditingContent({
                                ...editingContent,
                                section: e.target.value
                              })}
                              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">类型</label>
                            <select
                              value={editingContent.type}
                              onChange={(e) => setEditingContent({
                                ...editingContent,
                                type: e.target.value as any
                              })}
                              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg"
                            >
                              <option value="text">文本</option>
                              <option value="title">标题</option>
                              <option value="description">描述</option>
                              <option value="button">按钮</option>
                              <option value="placeholder">占位符</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">内容</label>
                          <textarea
                            value={editingContent.content}
                            onChange={(e) => setEditingContent({
                              ...editingContent,
                              content: e.target.value
                            })}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setEditingContent(null)}
                            className="px-4 py-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                          >
                            取消
                          </button>
                          <button
                            onClick={() => handleUpdateContent(editingContent)}
                            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                          >
                            保存
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      // 显示模式
                      <div>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="flex items-center gap-2">
                                {TYPE_ICONS[content.type]}
                                <span className="text-sm font-medium text-gray-500">
                                  {content.type}
                                </span>
                              </div>
                              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded-full">
                                {content.page}/{content.section}
                              </span>
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                content.isActive
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-gray-100 text-gray-500'
                              }`}>
                                {content.isActive ? '启用' : '禁用'}
                              </span>
                            </div>
                            <p className="text-gray-900 dark:text-white font-medium">
                              {content.content}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              最后修改: {content.lastModified.toLocaleString()}
                            </p>
                          </div>
                          <div className="flex gap-2 ml-4">
                            <button
                              onClick={() => setEditingContent(content)}
                              className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="cloud"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* 云提供商列表 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Cloud className="w-5 h-5 text-purple-600" />
                  云算力服务管理
                </h2>
              </div>

              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {cloudProviders.map((provider) => {
                  const providerType = PROVIDER_TYPES[provider.type];
                  const isTesting = testingProvider === provider.id;
                  const showApiKey = showApiKeys[provider.id];

                  return (
                    <div key={provider.id} className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 ${providerType.color} rounded-lg flex items-center justify-center text-white text-xl`}>
                            {providerType.icon}
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                              {provider.name}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {providerType.name}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                provider.status === 'active'
                                  ? 'bg-green-100 text-green-700'
                                  : provider.status === 'error'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-gray-100 text-gray-600'
                              }`}>
                                {provider.status === 'active' ? '活跃' :
                                 provider.status === 'error' ? '错误' : '未激活'}
                              </span>
                              {provider.lastTested && (
                                <span className="text-xs text-gray-500">
                                  最后测试: {provider.lastTested.toLocaleString()}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleTestProvider(provider.id)}
                            disabled={isTesting}
                            className="flex items-center gap-1 px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 disabled:opacity-50"
                          >
                            {isTesting ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <TestTube className="w-3 h-3" />
                            )}
                            {isTesting ? '测试中' : '测试'}
                          </button>
                          <button
                            onClick={() => setEditingProvider(provider)}
                            className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* 配置详情 */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm">
                            <Key className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-600 dark:text-gray-400">API Key:</span>
                            <span className="font-mono text-xs">
                              {showApiKey 
                                ? provider.config.apiKey || '未设置'
                                : provider.config.apiKey 
                                  ? '*'.repeat(Math.min(provider.config.apiKey.length, 20))
                                  : '未设置'
                              }
                            </span>
                            {provider.config.apiKey && (
                              <button
                                onClick={() => toggleApiKeyVisibility(provider.id)}
                                className="text-gray-500 hover:text-gray-700"
                              >
                                {showApiKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                              </button>
                            )}
                          </div>
                          {provider.config.model && (
                            <div className="flex items-center gap-2 text-sm">
                              <Server className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-600 dark:text-gray-400">模型:</span>
                              <span>{provider.config.model}</span>
                            </div>
                          )}
                        </div>
                        <div className="space-y-2">
                          {provider.rateLimit && (
                            <div className="flex items-center gap-2 text-sm">
                              <Activity className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-600 dark:text-gray-400">限制:</span>
                              <span>{provider.rateLimit.requestsPerMinute} 请求/分钟</span>
                            </div>
                          )}
                          {provider.cost && (
                            <div className="flex items-center gap-2 text-sm">
                              <DollarSign className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-600 dark:text-gray-400">费用:</span>
                              <span>输入 ${provider.cost.inputTokens}/1K tokens</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 测试结果 */}
                      {provider.testResult && (
                        <div className={`mt-3 p-3 rounded-lg text-sm ${
                          provider.status === 'active' 
                            ? 'bg-green-50 text-green-700' 
                            : 'bg-red-50 text-red-700'
                        }`}>
                          <div className="flex items-center gap-2">
                            {provider.status === 'active' ? (
                              <CheckCircle className="w-4 h-4" />
                            ) : (
                              <AlertCircle className="w-4 h-4" />
                            )}
                            <span className="font-medium">
                              {provider.status === 'active' ? '连接成功' : '连接失败'}
                            </span>
                          </div>
                          {typeof provider.testResult === 'string' && (
                            <p className="mt-1">{provider.testResult}</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 添加新提供商 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5 text-purple-600" />
                添加新服务提供商
              </h3>
              <div className="text-center py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                <Cloud className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  支持接入 OpenAI、Anthropic、Google 等主流 AI 服务
                </p>
                <button className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                  配置新服务
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ContentManager;