import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  Cloud,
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
  Key,
  TrendingUp,
  Activity,
  DollarSign,
  TestTube,
  ExternalLink,
  Zap,
  Server,
  Shield,
  Lock,
  Brain
} from 'lucide-react';

interface CloudProvider {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'error';
  config: {
    apiKey: string;
    baseUrl: string;
    models: string[];
  };
  lastTest?: {
    status: 'success' | 'error';
    latency: number;
    message: string;
    timestamp: string;
  };
}

interface CloudConfig {
  providers: CloudProvider[];
  activeProvider: string | null;
  fallbackEnabled: boolean;
  maxRetries: number;
  timeoutMs: number;
}

const CloudManager: React.FC = () => {
  const [config, setConfig] = useState<CloudConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState<string | null>(null);
  const [editingProvider, setEditingProvider] = useState<string | null>(null);
  const [showApiKey, setShowApiKey] = useState<{ [key: string]: boolean }>({});

  // 获取认证token
  const getToken = () => localStorage.getItem('auth_token');

  useEffect(() => {
    loadCloudConfig();
    loadCloudStatus();
  }, []);

  const loadCloudConfig = async () => {
    try {
      setLoading(true);
      const token = getToken();
      const response = await fetch('/api/admin/cloud-config', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('加载配置失败');
      }

      const data = await response.json();
      setConfig(data);
    } catch (error) {
      console.error('加载云算力配置失败:', error);
      toast.error('加载配置失败，请检查管理员权限');
    } finally {
      setLoading(false);
    }
  };

  const loadCloudStatus = async () => {
    try {
      const response = await fetch('/api/cloud-status');
      const data = await response.json();
      console.log('云算力状态:', data);
    } catch (error) {
      console.error('加载状态失败:', error);
    }
  };

  const handleSaveConfig = async (newConfig: CloudConfig) => {
    try {
      setSaving(true);
      const token = getToken();
      const response = await fetch('/api/admin/cloud-config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newConfig)
      });

      if (!response.ok) {
        throw new Error('保存配置失败');
      }

      const data = await response.json();
      setConfig(newConfig);
      toast.success('配置保存成功');
      setEditingProvider(null);
    } catch (error) {
      console.error('保存配置失败:', error);
      toast.error('保存配置失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  const handleActivateProvider = async (providerId: string) => {
    if (!config) return;

    try {
      const token = getToken();
      const response = await fetch(`/api/admin/cloud-providers/${providerId}/activate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('激活提供商失败');
      }

      const data = await response.json();
      toast.success(data.message);

      // 更新本地配置
      const newConfig: CloudConfig = {
        ...config,
        activeProvider: providerId,
        providers: config.providers.map(p => ({
          ...p,
          status: p.id === providerId ? 'active' as const : 'inactive' as const
        }))
      };
      setConfig(newConfig);
    } catch (error) {
      console.error('激活提供商失败:', error);
      toast.error('激活提供商失败，请重试');
    }
  };

  const handleTestProvider = async (providerId: string) => {
    if (!config) return;

    try {
      setTesting(providerId);
      const token = getToken();
      const response = await fetch(`/api/admin/cloud-providers/${providerId}/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '测试失败');
      }

      const data = await response.json();
      toast.success(`${data.provider} 连接测试成功`);
      
      // 更新提供商的测试状态
      if (config) {
        const newConfig: CloudConfig = {
          ...config,
          providers: config.providers.map(p => 
            p.id === providerId 
              ? {
                  ...p,
                  lastTest: {
                    status: 'success' as const,
                    latency: data.testResult.latency,
                    message: data.testResult.message,
                    timestamp: data.timestamp
                  }
                }
              : p
          )
        };
        setConfig(newConfig);
      }
    } catch (error) {
      console.error('测试提供商失败:', error);
      toast.error(`测试失败: ${error.message}`);
      
      // 更新提供商的错误状态
      if (config) {
        const newConfig: CloudConfig = {
          ...config,
          providers: config.providers.map(p => 
            p.id === providerId 
              ? {
                  ...p,
                  lastTest: {
                    status: 'error' as const,
                    latency: 0,
                    message: (error as Error).message,
                    timestamp: new Date().toISOString()
                  }
                }
              : p
          )
        };
        setConfig(newConfig);
      }
    } finally {
      setTesting(null);
    }
  };

  const handleUpdateProvider = (providerId: string, updates: Partial<CloudProvider>) => {
    if (!config) return;

    const newConfig = {
      ...config,
      providers: config.providers.map(p =>
        p.id === providerId ? { ...p, ...updates } : p
      )
    };
    setConfig(newConfig);
  };

  const getProviderIcon = (providerId: string) => {
    const icons: { [key: string]: JSX.Element } = {
      openai: <Zap className="w-5 h-5" />,
      claude: <Brain className="w-5 h-5" />,
      tongyi: <Cloud className="w-5 h-5" />
    };
    return icons[providerId] || <Server className="w-5 h-5" />;
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      active: 'text-green-600 bg-green-100',
      inactive: 'text-gray-600 bg-gray-100',
      error: 'text-red-600 bg-red-100'
    };
    return colors[status] || 'text-gray-600 bg-gray-100';
  };

  const getStatusText = (status: string) => {
    const texts: { [key: string]: string } = {
      active: '已激活',
      inactive: '未激活',
      error: '错误'
    };
    return texts[status] || '未知';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-3">
          <RefreshCw className="w-5 h-5 animate-spin text-blue-500" />
          <span className="text-gray-500">加载云算力配置...</span>
        </div>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <p className="text-gray-500">无法加载云算力配置</p>
        <p className="text-sm text-gray-400 mt-1">请检查管理员权限</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Cloud className="w-5 h-5 mr-2" />
            云算力接入管理
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            管理AI服务的云算力提供商配置和连接状态
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Shield className="w-4 h-4" />
          <span>管理员模式</span>
        </div>
      </div>

      {/* 全局配置 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">全局配置</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              当前激活提供商
            </label>
            <select
              value={config.activeProvider || ''}
              onChange={(e) => {
                if (e.target.value) {
                  handleActivateProvider(e.target.value);
                }
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">未选择</option>
              {config.providers.map(provider => (
                <option key={provider.id} value={provider.id}>
                  {provider.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              启用故障转移
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={config.fallbackEnabled}
                onChange={(e) => {
                  const newConfig = { ...config, fallbackEnabled: e.target.checked };
                  handleSaveConfig(newConfig);
                }}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">
                当主提供商失败时自动切换
              </span>
            </label>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              最大重试次数
            </label>
            <input
              type="number"
              min="0"
              max="10"
              value={config.maxRetries}
              onChange={(e) => {
                const newConfig = { ...config, maxRetries: parseInt(e.target.value) || 0 };
                handleSaveConfig(newConfig);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* 提供商列表 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h4 className="text-md font-medium text-gray-900">云算力提供商</h4>
        </div>
        
        <div className="divide-y divide-gray-200">
          {config.providers.map((provider) => (
            <div key={provider.id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className={`p-2 rounded-lg ${provider.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}>
                    {getProviderIcon(provider.id)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h5 className="text-lg font-medium text-gray-900">
                        {provider.name}
                      </h5>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(provider.status)}`}>
                        {getStatusText(provider.status)}
                      </span>
                      {provider.id === config.activeProvider && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          当前激活
                        </span>
                      )}
                    </div>
                    
                    {editingProvider === provider.id ? (
                      // 编辑模式
                      <div className="mt-4 space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            API密钥
                          </label>
                          <div className="flex space-x-2">
                            <input
                              type={showApiKey[provider.id] ? "text" : "password"}
                              value={provider.config.apiKey}
                              onChange={(e) => handleUpdateProvider(provider.id, {
                                config: { ...provider.config, apiKey: e.target.value }
                              })}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                              placeholder="输入API密钥"
                            />
                            <button
                              type="button"
                              onClick={() => setShowApiKey({
                                ...showApiKey,
                                [provider.id]: !showApiKey[provider.id]
                              })}
                              className="px-3 py-2 border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50"
                            >
                              {showApiKey[provider.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            基础URL
                          </label>
                          <input
                            type="url"
                            value={provider.config.baseUrl}
                            onChange={(e) => handleUpdateProvider(provider.id, {
                              config: { ...provider.config, baseUrl: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            支持的模型
                          </label>
                          <div className="space-y-2">
                            {provider.config.models.map((model, index) => (
                              <input
                                key={index}
                                type="text"
                                value={model}
                                onChange={(e) => {
                                  const newModels = [...provider.config.models];
                                  newModels[index] = e.target.value;
                                  handleUpdateProvider(provider.id, {
                                    config: { ...provider.config, models: newModels }
                                  });
                                }}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                              />
                            ))}
                          </div>
                        </div>
                        
                        <div className="flex space-x-3">
                          <button
                            onClick={() => handleSaveConfig(config)}
                            disabled={saving}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                          >
                            {saving ? '保存中...' : '保存'}
                          </button>
                          <button
                            onClick={() => setEditingProvider(null)}
                            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                          >
                            取消
                          </button>
                        </div>
                      </div>
                    ) : (
                      // 查看模式
                      <div className="mt-4 space-y-3">
                        <div className="flex items-center text-sm">
                          <Key className="w-4 h-4 mr-2 text-gray-400" />
                          <span className="text-gray-600">API密钥:</span>
                          <span className="ml-2 font-mono text-gray-800">
                            {provider.config.apiKey ? '******' : '未配置'}
                          </span>
                        </div>
                        
                        <div className="flex items-center text-sm">
                          <Globe className="w-4 h-4 mr-2 text-gray-400" />
                          <span className="text-gray-600">服务地址:</span>
                          <span className="ml-2 text-gray-800">{provider.config.baseUrl}</span>
                        </div>
                        
                        {provider.lastTest && (
                          <div className={`flex items-center text-sm ${provider.lastTest.status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                            {provider.lastTest.status === 'success' ? (
                              <CheckCircle className="w-4 h-4 mr-2" />
                            ) : (
                              <AlertCircle className="w-4 h-4 mr-2" />
                            )}
                            <span>最后测试: {provider.lastTest.message}</span>
                            <span className="ml-2 text-gray-500">
                              ({provider.lastTest.latency}ms)
                            </span>
                          </div>
                        )}
                        
                        <div className="flex items-center text-sm text-gray-600">
                          <span className="mr-2">支持模型:</span>
                          <div className="flex flex-wrap gap-1">
                            {provider.config.models.map((model, index) => (
                              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                                {model}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* 操作按钮 */}
                <div className="flex items-center space-x-2 ml-4">
                  {editingProvider !== provider.id && (
                    <>
                      <button
                        onClick={() => handleTestProvider(provider.id)}
                        disabled={testing === provider.id || !provider.config.apiKey}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                      >
                        {testing === provider.id ? (
                          <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                        ) : (
                          <TestTube className="w-4 h-4 mr-1" />
                        )}
                        测试
                      </button>
                      
                      <button
                        onClick={() => setEditingProvider(provider.id)}
                        className="inline-flex items-center px-3 py-1.5 border border-blue-300 text-sm font-medium rounded-md text-blue-700 bg-white hover:bg-blue-50"
                      >
                        <Edit3 className="w-4 h-4 mr-1" />
                        配置
                      </button>
                      
                      {provider.id !== config.activeProvider && (
                        <button
                          onClick={() => handleActivateProvider(provider.id)}
                          className="inline-flex items-center px-3 py-1.5 border border-green-300 text-sm font-medium rounded-md text-green-700 bg-white hover:bg-green-50"
                        >
                          <Zap className="w-4 h-4 mr-1" />
                          激活
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 使用说明 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">管理说明</h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li>配置API密钥后才能激活云算力提供商</li>
                <li>建议在激活前先测试连接以确保配置正确</li>
                <li>启用故障转移可在主提供商失败时自动切换到备用提供商</li>
                <li>所有配置变更需要管理员权限</li>
                <li>API密钥等敏感信息不会在界面上完整显示</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CloudManager;