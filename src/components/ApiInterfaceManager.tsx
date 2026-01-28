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
  TestTube,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  Zap,
  Settings2
} from 'lucide-react';
import {
  ApiConfig,
  ApiFunctionType,
  ApiProvider,
  ModelMode,
  FUNCTION_TYPE_INFO,
  MODEL_MODE_INFO,
  PROVIDER_MODELS,
  PROVIDER_CONFIGS,
  getProvidersByCategory
} from '../types/apiConfig';

interface ApiInterfaceManagerProps {
  initialFunctionType?: ApiFunctionType;
}

const ApiInterfaceManager: React.FC<ApiInterfaceManagerProps> = ({ initialFunctionType = 'image-generation' }) => {
  const [activeFunctionType, setActiveFunctionType] = useState<ApiFunctionType>(initialFunctionType);
  const [configs, setConfigs] = useState<Record<ApiFunctionType, ApiConfig[]>>({
    'image-generation': [],
    'title-generation': [],
    'prompt-management': []
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState<string | null>(null);
  const [showApiKeys, setShowApiKeys] = useState<{ [key: string]: boolean }>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [providerCategory, setProviderCategory] = useState<'international' | 'domestic' | 'custom'>('international');
  const [showProviderEdit, setShowProviderEdit] = useState(false);
  const [editingProvider, setEditingProvider] = useState<ApiProvider | null>(null);
  const [manualModelInput, setManualModelInput] = useState(false);
  const [formData, setFormData] = useState<Partial<ApiConfig>>({
    functionType: initialFunctionType,
    modelName: '',
    modelId: '',
    modelMode: 'chat' as ModelMode,
    apiKey: '',
    apiEndpoint: '',
    isActive: true,
    priority: 1
  });

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/admin/api-configs', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('加载API配置失败');
      }

      const data = await response.json();
      console.log('API配置加载成功:', data);
      setConfigs(data.data);
    } catch (error) {
      console.error('加载API配置失败:', error);
      toast.error('加载API配置失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    const { functionType, provider, modelName, modelId, modelMode, apiKey, apiEndpoint, isActive, priority } = formData;

    if (!functionType || !provider || !modelName || !modelId || !apiKey) {
      toast.error('请填写所有必填字段');
      return;
    }

    try {
      setSaving(true);
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/admin/api-configs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          functionType,
          provider,
          modelName,
          modelId,
          modelMode: modelMode || 'chat',
          apiKey,
          apiEndpoint,
          isActive,
          priority
        })
      });

      if (!response.ok) {
        throw new Error('保存API配置失败');
      }

      const data = await response.json();
      toast.success(data.message);

      await loadConfigs();
      setShowAddForm(false);
      resetFormData();
    } catch (error) {
      console.error('保存API配置失败:', error);
      toast.error('保存API配置失败');
    } finally {
      setSaving(false);
    }
  };

  const handleTestApi = async (configId: string) => {
    try {
      setTesting(configId);
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/api-configs/${configId}/test`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('测试API失败');
      }

      const data = await response.json();
      
      // 更新本地配置状态
      await loadConfigs();
      
      toast.success(`API测试完成: ${data.result.status === 'success' ? '成功' : '失败'}`);
    } catch (error) {
      console.error('测试API失败:', error);
      toast.error('测试API失败');
    } finally {
      setTesting(null);
    }
  };

  const handleDeleteConfig = async (configId: string) => {
    if (!confirm('确定要删除这个API配置吗？')) {
      return;
    }

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/api-configs/${configId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('删除API配置失败');
      }

      toast.success('API配置已删除');
      await loadConfigs();
    } catch (error) {
      console.error('删除API配置失败:', error);
      toast.error('删除API配置失败');
    }
  };

  const handleToggleActive = async (configId: string, currentStatus: boolean) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/api-configs/${configId}/activate`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: !currentStatus })
      });

      if (!response.ok) {
        throw new Error('更新API配置状态失败');
      }

      toast.success(`API配置已${!currentStatus ? '激活' : '停用'}`);
      await loadConfigs();
    } catch (error) {
      console.error('更新API配置状态失败:', error);
      toast.error('更新API配置状态失败');
    }
  };

  const toggleApiKeyVisibility = (configId: string) => {
    setShowApiKeys(prev => ({
      ...prev,
      [configId]: !prev[configId]
    }));
  };

  const resetFormData = () => {
    setFormData({
      functionType: activeFunctionType,
      modelName: '',
      modelId: '',
      modelMode: 'chat' as ModelMode,
      apiKey: '',
      apiEndpoint: '',
      isActive: true,
      priority: 1
    });
    setProviderCategory('international');
    setManualModelInput(false);
  };

  const getProviderModels = (provider: ApiProvider) => {
    return PROVIDER_MODELS[provider] || [];
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'success':
        return 'text-green-600 bg-green-100 border-green-200';
      case 'error':
        return 'text-red-600 bg-red-100 border-red-200';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusIcon = (status: string | null) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'error':
        return <XCircle className="w-4 h-4" />;
      case 'pending':
        return <RefreshCw className="w-4 h-4 animate-spin" />;
      default:
        return <Clock className="w-4 h-4" />;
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

  const currentConfigs = configs[activeFunctionType] || [];

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">API接口管理</h2>
          <p className="text-gray-600 mt-1">按功能分类管理不同API接口配置</p>
        </div>
        <button
          onClick={() => {
            resetFormData();
            setFormData(prev => ({ ...prev, functionType: activeFunctionType }));
            setShowAddForm(true);
          }}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5 mr-2" />
          添加API配置
        </button>
      </div>

      {/* 功能类型标签 */}
      <div className="bg-white rounded-lg shadow p-2">
        <div className="flex space-x-2">
          {(Object.keys(FUNCTION_TYPE_INFO) as ApiFunctionType[]).map(type => {
            const info = FUNCTION_TYPE_INFO[type];
            const isActive = activeFunctionType === type;
            const configCount = configs[type]?.length || 0;
            const activeCount = configs[type]?.filter(c => c.isActive).length || 0;

            return (
              <button
                key={type}
                onClick={() => setActiveFunctionType(type)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 border-2 border-blue-500'
                    : 'text-gray-600 hover:bg-gray-50 border-2 border-transparent'
                }`}
              >
                <span className="text-2xl">{info.icon}</span>
                <div className="text-left">
                  <div className="font-medium text-sm">{info.label}</div>
                  <div className="text-xs text-gray-500">
                    {activeCount}/{configCount} 已激活
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 功能描述 */}
      <div className={`rounded-lg p-4 ${FUNCTION_TYPE_INFO[activeFunctionType].color} bg-opacity-10`}>
        <div className="flex items-center space-x-3">
          <span className="text-3xl">{FUNCTION_TYPE_INFO[activeFunctionType].icon}</span>
          <div>
            <h3 className="font-semibold text-gray-900">{FUNCTION_TYPE_INFO[activeFunctionType].label}</h3>
            <p className="text-sm text-gray-600">{FUNCTION_TYPE_INFO[activeFunctionType].description}</p>
          </div>
        </div>
      </div>

      {/* API配置列表 */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              已配置的API
            </h3>
            <button
              onClick={loadConfigs}
              className="flex items-center text-sm text-gray-600 hover:text-gray-900"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              刷新
            </button>
          </div>
          
          {currentConfigs.length === 0 ? (
            <div className="text-center py-12">
              <Key className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">还没有配置{FUNCTION_TYPE_INFO[activeFunctionType].label}的API</p>
              <button
                onClick={() => {
                  resetFormData();
                  setFormData(prev => ({ ...prev, functionType: activeFunctionType }));
                  setShowAddForm(true);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                立即添加配置
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {currentConfigs.map((config) => (
                <motion.div
                  key={config.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`border-2 rounded-lg p-4 transition-all ${
                    config.isActive
                      ? 'border-green-200 bg-green-50'
                      : 'border-gray-200 bg-gray-50 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          FUNCTION_TYPE_INFO[config.functionType].color
                        }`}>
                          <Key className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium text-gray-900">{config.modelName}</h4>
                            {config.isActive && (
                              <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                                激活
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">
                            {config.provider} • {config.modelId}
                          </p>
                        </div>
                      </div>
                      
                      <div className="mt-3 flex items-center space-x-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(config.testStatus)}`}>
                          {getStatusIcon(config.testStatus)}
                          <span className="ml-1">
                            {config.testStatus === 'success' ? '正常' : 
                             config.testStatus === 'error' ? '错误' :
                             config.testStatus === 'pending' ? '测试中' : '未测试'}
                          </span>
                        </span>
                        
                        {config.lastTested && (
                          <span className="text-xs text-gray-500 flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            最后测试: {new Date(config.lastTested).toLocaleString()}
                          </span>
                        )}
                        
                        {config.testLatency && config.testStatus === 'success' && (
                          <span className="text-xs text-gray-500 flex items-center">
                            <Zap className="w-3 h-3 mr-1" />
                            {config.testLatency}ms
                          </span>
                        )}
                      </div>

                      {config.testMessage && config.testStatus === 'error' && (
                        <p className="mt-2 text-sm text-red-600">{config.testMessage}</p>
                      )}
                    </div>
                    
                    <div className="flex flex-col space-y-2 ml-4">
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => toggleApiKeyVisibility(config.id)}
                          className="p-2 text-gray-400 hover:text-gray-600"
                          title="显示/隐藏API密钥"
                        >
                          {showApiKeys[config.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        
                        <button
                          onClick={() => handleTestApi(config.id)}
                          disabled={testing === config.id}
                          className="p-2 text-gray-400 hover:text-blue-600 disabled:opacity-50"
                          title="测试API"
                        >
                          {testing === config.id ? (
                            <RefreshCw className="w-4 h-4 animate-spin" />
                          ) : (
                            <TestTube className="w-4 h-4" />
                          )}
                        </button>
                        
                        <button
                          onClick={() => handleToggleActive(config.id, config.isActive)}
                          className="p-2 text-gray-400 hover:text-green-600"
                          title={config.isActive ? '停用' : '激活'}
                        >
                          {config.isActive ? (
                            <XCircle className="w-4 h-4" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4" />
                          )}
                        </button>
                        
                        <button
                          onClick={() => handleDeleteConfig(config.id)}
                          className="p-2 text-gray-400 hover:text-red-600"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {showApiKeys[config.id] && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-4 p-3 bg-white rounded border"
                    >
                      <p className="text-sm font-medium text-gray-700 mb-1">API密钥:</p>
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded break-all">
                        {config.apiKey}
                      </code>
                      {config.apiEndpoint && (
                        <>
                          <p className="text-sm font-medium text-gray-700 mt-2 mb-1">API端点:</p>
                          <code className="text-xs bg-gray-100 px-2 py-1 rounded break-all">
                            {config.apiEndpoint}
                          </code>
                        </>
                      )}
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
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100]"
            onClick={() => setShowAddForm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">添加API配置</h3>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    功能类型 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.functionType}
                    onChange={(e) => setFormData(prev => ({ ...prev, functionType: e.target.value as ApiFunctionType }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {(Object.keys(FUNCTION_TYPE_INFO) as ApiFunctionType[]).map(type => (
                      <option key={type} value={type}>
                        {FUNCTION_TYPE_INFO[type].icon} {FUNCTION_TYPE_INFO[type].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API提供商 <span className="text-red-500">*</span>
                  </label>
                  <div className="space-y-2">
                    {/* 供应商分类切换 */}
                    <div className="flex space-x-2 mb-2">
                      {(['international', 'domestic', 'custom'] as const).map(category => (
                        <button
                          key={category}
                          type="button"
                          onClick={() => {
                            setProviderCategory(category);
                            // 切换分类时清空提供商选择
                            const newFormData = { ...formData };
                            delete newFormData.provider;
                            setFormData({
                              ...newFormData,
                              modelName: '',
                              modelId: ''
                            });
                          }}
                          className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                            providerCategory === category
                              ? category === 'international'
                                ? 'bg-blue-100 text-blue-700'
                                : category === 'domestic'
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-purple-100 text-purple-700'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {category === 'international' ? '🌍 国外' : category === 'domestic' ? '🇨🇳 国内' : '⚙️ 自定义'}
                        </button>
                      ))}
                    </div>

                    {/* 供应商选择 */}
                    <select
                      value={formData.provider || ''}
                      onChange={(e) => {
                        const provider = e.target.value as ApiProvider;
                        setFormData(prev => ({
                          ...prev,
                          provider,
                          modelName: '',
                          modelId: '',
                          apiEndpoint: PROVIDER_CONFIGS[provider]?.defaultEndpoint || ''
                        }));
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">请选择API提供商</option>
                      {getProvidersByCategory(providerCategory).map(provider => {
                        const config = PROVIDER_CONFIGS[provider];
                        return (
                          <option key={provider} value={provider}>
                            {config.displayName} {config.website ? `(${config.website.replace('https://', '')})` : ''}
                          </option>
                        );
                      })}
                    </select>

                    {/* 供应商信息显示 */}
                    {formData.provider && PROVIDER_CONFIGS[formData.provider] && (
                      <div className="p-3 bg-blue-50 rounded-md border border-blue-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">
                              {PROVIDER_CONFIGS[formData.provider].displayName}
                            </p>
                            {PROVIDER_CONFIGS[formData.provider].website && (
                              <a
                                href={PROVIDER_CONFIGS[formData.provider].website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 hover:underline"
                              >
                                访问官网 →
                              </a>
                            )}
                          </div>
                          {formData.provider && PROVIDER_CONFIGS[formData.provider]?.isEditable && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProvider(formData.provider!);
                                setShowProviderEdit(true);
                              }}
                              className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                            >
                              <Settings2 className="w-4 h-4" />
                              编辑配置
                            </button>
                          )}
                        </div>
                        {PROVIDER_CONFIGS[formData.provider].defaultEndpoint && (
                          <p className="text-xs text-gray-500 mt-1">
                            默认端点: {PROVIDER_CONFIGS[formData.provider].defaultEndpoint}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    模型配置 <span className="text-red-500">*</span>
                  </label>

                  {/* 手动输入切换 */}
                  <div className="mb-3">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={manualModelInput}
                        onChange={(e) => {
                          setManualModelInput(e.target.checked);
                          if (e.target.checked) {
                            // 切换到手动输入时清空模型选择
                            setFormData(prev => ({
                              ...prev,
                              modelId: '',
                              modelName: '',
                              modelMode: 'chat' as ModelMode
                            }));
                          }
                        }}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">手动输入模型信息</span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                      开启后可以手动输入任意模型名称和ID，不受预设列表限制
                    </p>
                  </div>

                  {!manualModelInput ? (
                    /* 预设模型选择 */
                    <div className="space-y-3">
                      <select
                        value={formData.modelId}
                        onChange={(e) => {
                          const models = getProviderModels(formData.provider!);
                          const selectedModel = models.find((m: any) => m.id === e.target.value);
                          setFormData(prev => ({
                            ...prev,
                            modelId: e.target.value,
                            modelName: selectedModel?.label || '',
                            modelMode: selectedModel?.mode || 'chat'
                          }));
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        disabled={!formData.provider}
                      >
                        <option value="">请选择模型</option>
                        {formData.provider && getProviderModels(formData.provider).map((model: any) => (
                          <option key={model.id} value={model.id}>
                            {model.label} {model.mode ? `[${MODEL_MODE_INFO[model.mode as ModelMode]?.label || model.mode}]` : ''}
                          </option>
                        ))}
                      </select>

                      {/* 模型模式显示（选择后显示） */}
                      {formData.modelId && formData.modelMode && (
                        <div className={`p-2 rounded-md text-sm ${MODEL_MODE_INFO[formData.modelMode].color} bg-opacity-10`}>
                          <span className="mr-2">{MODEL_MODE_INFO[formData.modelMode].icon}</span>
                          <span className="font-medium">{MODEL_MODE_INFO[formData.modelMode].label}</span>
                          <span className="ml-2 text-gray-600">- {MODEL_MODE_INFO[formData.modelMode].description}</span>
                        </div>
                      )}

                      {/* 自定义模型名称覆盖 */}
                      <input
                        type="text"
                        value={formData.modelName}
                        onChange={(e) => setFormData(prev => ({ ...prev, modelName: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="自定义模型名称（可选）"
                      />
                      <p className="text-xs text-gray-500">留空则使用预设模型名称</p>
                    </div>
                  ) : (
                    /* 手动输入 */
                    <div className="space-y-3 p-4 bg-gray-50 rounded-md border border-gray-200">
                      {/* 模型模式选择 */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          模型模式
                        </label>
                        <select
                          value={formData.modelMode || 'chat'}
                          onChange={(e) => setFormData(prev => ({ ...prev, modelMode: e.target.value as ModelMode }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {(Object.keys(MODEL_MODE_INFO) as ModelMode[]).map(mode => (
                            <option key={mode} value={mode}>
                              {MODEL_MODE_INFO[mode].icon} {MODEL_MODE_INFO[mode].label} - {MODEL_MODE_INFO[mode].description}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          模型ID <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.modelId}
                          onChange={(e) => setFormData(prev => ({ ...prev, modelId: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="例如: gpt-4, doubao-pro, claude-3-opus"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          模型名称 <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.modelName}
                          onChange={(e) => setFormData(prev => ({ ...prev, modelName: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="例如: GPT-4o, Claude 3.5 Sonnet"
                        />
                      </div>

                      <div className="p-3 bg-blue-50 rounded-md border border-blue-200">
                        <p className="text-sm text-blue-800">
                          💡 提示：手动输入时，模型ID需要与API文档中指定的值完全一致。模型名称用于显示。
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API密钥 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    value={formData.apiKey}
                    onChange={(e) => setFormData(prev => ({ ...prev, apiKey: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="输入API密钥"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API端点（可选）
                  </label>
                  <input
                    type="text"
                    value={formData.apiEndpoint}
                    onChange={(e) => setFormData(prev => ({ ...prev, apiEndpoint: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={
                      formData.provider && PROVIDER_CONFIGS[formData.provider].defaultEndpoint
                        ? `默认: ${PROVIDER_CONFIGS[formData.provider].defaultEndpoint}`
                        : '例如: https://api.example.com/v1'
                    }
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.provider && PROVIDER_CONFIGS[formData.provider].defaultEndpoint
                      ? '留空使用默认端点，可覆盖为自定义端点'
                      : '自定义API需要填写'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      优先级
                    </label>
                    <input
                      type="number"
                      value={formData.priority}
                      onChange={(e) => setFormData(prev => ({ ...prev, priority: parseInt(e.target.value) || 1 }))}
                      min="1"
                      max="999"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <p className="text-xs text-gray-500 mt-1">数字越小优先级越高</p>
                  </div>

                  <div className="flex items-center pt-6">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">启用此配置</span>
                    </label>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex space-x-3">
                <button
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleSaveConfig}
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {saving ? '保存中...' : '保存配置'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* 供应商编辑弹窗 */}
        <AnimatePresence>
          {showProviderEdit && editingProvider && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100]"
              onClick={() => setShowProviderEdit(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white rounded-lg p-6 w-full max-w-lg"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">编辑供应商配置</h3>
                  <button
                    onClick={() => setShowProviderEdit(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="font-medium text-gray-900 mb-1">
                      {PROVIDER_CONFIGS[editingProvider].displayName}
                    </p>
                    {PROVIDER_CONFIGS[editingProvider].website && (
                      <a
                        href={PROVIDER_CONFIGS[editingProvider].website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline"
                      >
                        {PROVIDER_CONFIGS[editingProvider].website}
                      </a>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      可用模型列表
                    </label>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {PROVIDER_MODELS[editingProvider].map((model: any) => (
                        <div key={model.id} className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                          <input
                            type="text"
                            value={model.label}
                            readOnly
                            className="flex-1 px-3 py-1.5 border border-gray-200 rounded-md bg-white text-sm"
                          />
                          <span className="text-xs text-gray-500">ID:</span>
                          <input
                            type="text"
                            value={model.id}
                            readOnly
                            className="w-32 px-3 py-1.5 border border-gray-200 rounded-md bg-white text-sm"
                          />
                          {model.mode && MODEL_MODE_INFO[model.mode as ModelMode] && (
                            <span className={`px-2 py-0.5 text-xs rounded-full ${MODEL_MODE_INFO[model.mode as ModelMode].color} bg-opacity-20`}>
                              {MODEL_MODE_INFO[model.mode as ModelMode].icon} {MODEL_MODE_INFO[model.mode as ModelMode].label}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      💡 提示: 这是预设的模型列表，实际使用时可以输入自定义模型名称。方括号中的是模型模式类型。
                    </p>
                  </div>

                  {PROVIDER_CONFIGS[editingProvider].defaultEndpoint && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        默认API端点
                      </label>
                      <input
                        type="text"
                        value={PROVIDER_CONFIGS[editingProvider].defaultEndpoint || ''}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-sm"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        默认端点可在添加配置时覆盖
                      </p>
                    </div>
                  )}

                  <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <p className="text-sm text-yellow-800">
                      ⚠️ 注意: 预设供应商的配置信息为系统内置，仅供参考。
                      如需使用自定义端点，请在添加配置时在"API端点"字段中填写。
                    </p>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    onClick={() => setShowProviderEdit(false)}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    关闭
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </AnimatePresence>
    </div>
  );
};

export default ApiInterfaceManager;
