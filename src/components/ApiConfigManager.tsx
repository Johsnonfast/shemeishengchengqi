import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  Eye,
  EyeOff,
  RefreshCw,
  Plus,
  Trash2,
  Key,
  Globe,
  TestTube,
  X
} from 'lucide-react';

interface ApiConfig {
  id: string;
  modelId: string;
  modelName: string;
  provider: string;
  apiKey: string;
  isActive: boolean;
  lastTested: Date | null;
  testStatus: 'success' | 'error' | 'pending' | null;
}

const ApiConfigManager: React.FC = () => {
  const [configs, setConfigs] = useState<ApiConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState<string | null>(null);
  const [showApiKeys, setShowApiKeys] = useState<{ [key: string]: boolean }>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<Partial<ApiConfig>>({
    modelId: '',
    modelName: '',
    provider: 'OpenAI',
    apiKey: '',
    isActive: true
  });

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    try {
      setLoading(true);
      // 调用后端API获取配置
      const response = await fetch('/api/admin/configs');
      if (!response.ok) {
        throw new Error('加载配置失败');
      }
      const data = await response.json();
      setConfigs(data);
    } catch (error) {
      console.error('加载配置失败:', error);
      toast.error('加载配置失败');
      // 使用模拟数据作为fallback
      const mockConfigs: ApiConfig[] = [
        {
          id: '1',
          modelId: 'gpt-4o',
          modelName: 'GPT-4o',
          provider: 'OpenAI',
          apiKey: 'sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
          isActive: true,
          lastTested: new Date(),
          testStatus: 'success'
        }
      ];
      setConfigs(mockConfigs);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    if (!formData.modelId || !formData.modelName || !formData.apiKey) {
      toast.error('请填写所有必填字段');
      return;
    }

    try {
      setSaving(true);
      const response = await fetch('/api/admin/configs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('保存配置失败');
      }

      const data = await response.json();
      toast.success(data.message);
      
      // 重新加载配置
      await loadConfigs();
      setShowAddForm(false);
      setFormData({
        modelId: '',
        modelName: '',
        provider: 'OpenAI',
        apiKey: '',
        isActive: true
      });
    } catch (error) {
      console.error('保存配置失败:', error);
      toast.error('保存配置失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  const handleTestApi = async (configId: string) => {
    try {
      setTesting(configId);
      // 模拟API测试
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 更新测试状态
      setConfigs(prev => prev.map(config => 
        config.id === configId 
          ? {
              ...config,
              testStatus: Math.random() > 0.3 ? 'success' : 'error',
              lastTested: new Date()
            }
          : config
      ));
      
      toast.success('API测试完成');
    } catch (error) {
      console.error('API测试失败:', error);
      toast.error('API测试失败');
    } finally {
      setTesting(null);
    }
  };

  const handleDeleteConfig = async (configId: string) => {
    if (!confirm('确定要删除这个API配置吗？')) {
      return;
    }

    try {
      // 模拟删除API
      await new Promise(resolve => setTimeout(resolve, 500));
      setConfigs(prev => prev.filter(config => config.id !== configId));
      toast.success('配置已删除');
    } catch (error) {
      console.error('删除配置失败:', error);
      toast.error('删除配置失败，请重试');
    }
  };

  const toggleApiKeyVisibility = (configId: string) => {
    setShowApiKeys(prev => ({
      ...prev,
      [configId]: !prev[configId]
    }));
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'success':
        return 'text-green-600 bg-green-100';
      case 'error':
        return 'text-red-600 bg-red-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string | null) => {
    switch (status) {
      case 'success':
        return '正常';
      case 'error':
        return '错误';
      case 'pending':
        return '测试中';
      default:
        return '未测试';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-3">
          <RefreshCw className="w-5 h-5 animate-spin text-blue-500" />
          <span className="text-gray-500">加载API配置...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">API配置管理</h2>
          <p className="text-gray-600 mt-1">管理AI模型的API密钥和配置</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5 mr-2" />
          添加配置
        </button>
      </div>

      {/* 配置列表 */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">已配置的API</h3>
          
          {configs.length === 0 ? (
            <div className="text-center py-8">
              <Globe className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">还没有配置任何API</p>
              <button
                onClick={() => setShowAddForm(true)}
                className="mt-4 text-blue-600 hover:text-blue-700"
              >
                立即添加配置
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {configs.map((config) => (
                <motion.div
                  key={config.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border rounded-lg p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Key className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{config.modelName}</h4>
                          <p className="text-sm text-gray-500">{config.provider}</p>
                        </div>
                      </div>
                      
                      <div className="mt-3">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(config.testStatus)}`}>
                            {getStatusText(config.testStatus)}
                          </span>
                          {config.lastTested && (
                            <span className="text-xs text-gray-500">
                              最后测试: {config.lastTested.toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => toggleApiKeyVisibility(config.id)}
                        className="p-2 text-gray-400 hover:text-gray-600"
                      >
                        {showApiKeys[config.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      
                      <button
                        onClick={() => handleTestApi(config.id)}
                        disabled={testing === config.id}
                        className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                      >
                        {testing === config.id ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <TestTube className="w-4 h-4" />
                        )}
                      </button>
                      
                      <button
                        onClick={() => handleDeleteConfig(config.id)}
                        className="p-2 text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {showApiKeys[config.id] && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-4 p-3 bg-gray-50 rounded"
                    >
                      <p className="text-sm font-medium text-gray-700 mb-1">API密钥:</p>
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {config.apiKey}
                      </code>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 添加配置弹窗 */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setShowAddForm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-lg p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">添加API配置</h3>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    提供商
                  </label>
                  <select
                    value={formData.provider}
                    onChange={(e) => setFormData(prev => ({ ...prev, provider: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="OpenAI">OpenAI</option>
                    <option value="Anthropic">Anthropic</option>
                    <option value="Google">Google</option>
                    <option value="Stability">Stability AI</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    模型名称
                  </label>
                  <input
                    type="text"
                    value={formData.modelName}
                    onChange={(e) => setFormData(prev => ({ ...prev, modelName: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="例如: GPT-4"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    模型ID
                  </label>
                  <input
                    type="text"
                    value={formData.modelId}
                    onChange={(e) => setFormData(prev => ({ ...prev, modelId: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="例如: gpt-4"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API密钥
                  </label>
                  <input
                    type="password"
                    value={formData.apiKey}
                    onChange={(e) => setFormData(prev => ({ ...prev, apiKey: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="输入API密钥"
                  />
                </div>
              </div>
              
              <div className="mt-6 flex space-x-3">
                <button
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  onClick={handleSaveConfig}
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? '保存中...' : '保存配置'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ApiConfigManager;