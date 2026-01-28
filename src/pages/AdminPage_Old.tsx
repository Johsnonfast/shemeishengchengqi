import React, { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useTheme } from '@/hooks/useTheme';
import { APIContext } from '../contexts/apiContext';
import {
  Settings,
  Key,
  Server,
  Monitor,
  Save,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  AlertTriangle,
  Info,
  Zap,
  Cloud,
  Cpu,
  HardDrive,
  Wifi,
  Shield,
  RefreshCw
} from 'lucide-react';
import { ContentManager } from '../components/ContentManager';

// 定义API配置类型
type APIConfig = {
  id: string;
  modelId: string;
  modelName: string;
  provider: string;
  apiKey: string;
  isActive: boolean;
  lastTested?: Date;
  testStatus?: 'success' | 'failed' | 'pending';
};

// 定义云算力需求类型
type CloudRequirement = {
  modelId: string;
  modelName: string;
  minCPU: string;
  minRAM: string;
  minGPU?: string;
  recommendedCPU: string;
  recommendedRAM: string;
  recommendedGPU?: string;
  estimatedCostPerHour: string;
  description: string;
};

const AdminPage: React.FC = () => {
  const { isDark } = useTheme();
  const { models, selectedModel, setSelectedModel } = useContext(APIContext);
  const [activeSection, setActiveSection] = useState<'content' | 'api' | 'cloud'>('content');
  
  // 状态管理
  const [apiConfigs, setApiConfigs] = useState<APIConfig[]>([]);
  const [isAddingConfig, setIsAddingConfig] = useState(false);
  const [editingConfig, setEditingConfig] = useState<APIConfig | null>(null);
  const [showApiKeys, setShowApiKeys] = useState<{ [key: string]: boolean }>({});
  const [testingApi, setTestingApi] = useState<string | null>(null);
  
  // 新配置表单状态
  const [newConfig, setNewConfig] = useState({
    modelId: '',
    apiKey: ''
  });
  
  // 云算力需求数据
  const cloudRequirements: CloudRequirement[] = [
    {
      modelId: 'gpt-4o',
      modelName: 'GPT-4o',
      minCPU: '2 cores',
      minRAM: '4GB',
      recommendedCPU: '4 cores',
      recommendedRAM: '8GB',
      estimatedCostPerHour: '$0.15-0.30',
      description: 'OpenAI最新旗舰模型，支持文本生成、图像理解等多种任务'
    },
    {
      modelId: 'claude-3-opus',
      modelName: 'Claude 3 Opus',
      minCPU: '2 cores',
      minRAM: '4GB',
      recommendedCPU: '4 cores',
      recommendedRAM: '8GB',
      estimatedCostPerHour: '$0.20-0.40',
      description: 'Anthropic最强大的模型，在复杂推理任务中表现出色'
    },
    {
      modelId: 'gemini-pro',
      modelName: 'Gemini Pro',
      minCPU: '2 cores',
      minRAM: '4GB',
      recommendedCPU: '4 cores',
      recommendedRAM: '8GB',
      estimatedCostPerHour: '$0.10-0.25',
      description: 'Google多模态大模型，支持文本、图像、音频处理'
    },
    {
      modelId: 'dall-e-3',
      modelName: 'DALL-E 3',
      minCPU: '4 cores',
      minRAM: '8GB',
      minGPU: 'NVIDIA T4 或同等性能',
      recommendedCPU: '8 cores',
      recommendedRAM: '16GB',
      recommendedGPU: 'NVIDIA A10 或更高',
      estimatedCostPerHour: '$0.30-0.80',
      description: 'OpenAI图像生成模型，需要GPU加速以获得最佳性能'
    }
  ];

  // 模拟从后端加载配置
  React.useEffect(() => {
    const mockConfigs: APIConfig[] = [
      {
        id: '1',
        modelId: 'gpt-4o',
        modelName: 'GPT-4o',
        provider: 'OpenAI',
        apiKey: 'sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
        isActive: true,
        lastTested: new Date(Date.now() - 3600000),
        testStatus: 'success'
      }
    ];
    setApiConfigs(mockConfigs);
  }, []);

  // 添加API配置
  const handleAddConfig = () => {
    if (!newConfig.modelId || !newConfig.apiKey.trim()) {
      toast('请选择模型并输入API密钥');
      return;
    }

    const selectedModelInfo = models.find(m => m.id === newConfig.modelId);
    if (!selectedModelInfo) {
      toast('选择的模型无效');
      return;
    }

    const config: APIConfig = {
      id: Date.now().toString(),
      modelId: newConfig.modelId,
      modelName: selectedModelInfo.name,
      provider: selectedModelInfo.provider,
      apiKey: newConfig.apiKey,
      isActive: true
    };

    setApiConfigs([...apiConfigs, config]);
    setNewConfig({ modelId: '', apiKey: '' });
    setIsAddingConfig(false);
    toast('API配置已添加');
  };

  // 删除API配置
  const handleDeleteConfig = (id: string) => {
    setApiConfigs(apiConfigs.filter(config => config.id !== id));
    toast('API配置已删除');
  };

  // 测试API连接
  const handleTestApi = async (config: APIConfig) => {
    setTestingApi(config.id);
    
    // 模拟API测试
    setTimeout(() => {
      const success = Math.random() > 0.3; // 70%成功率模拟
      
      setApiConfigs(apiConfigs.map(c => 
        c.id === config.id 
          ? { ...c, lastTested: new Date(), testStatus: success ? 'success' : 'failed' }
          : c
      ));
      
      setTestingApi(null);
    toast(success ? 'API连接测试成功' : 'API连接测试失败');
    }, 2000);
  };

  // 切换API密钥显示状态
  const toggleApiKeyVisibility = (configId: string) => {
    setShowApiKeys(prev => ({
      ...prev,
      [configId]: !prev[configId]
    }));
  };

  // 获取云算力需求
  const getCloudRequirement = (modelId: string) => {
    return cloudRequirements.find(req => req.modelId === modelId);
  };

  return (
    <div className={`min-h-screen ${isDark ? 'dark' : ''}`}>
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-2`}>
            系统管理
          </h1>
          <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            管理页面内容和云服务配置
          </p>
        </div>

        {/* 功能切换标签 */}
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg mb-6">
          <button
            onClick={() => setActiveSection('content')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md transition-all ${
              activeSection === 'content'
                ? 'bg-white dark:bg-gray-700 text-purple-600 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
            }`}
          >
            <Settings className="w-4 h-4" />
            内容管理
          </button>
          <button
            onClick={() => setActiveSection('api')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md transition-all ${
              activeSection === 'api'
                ? 'bg-white dark:bg-gray-700 text-purple-600 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
            }`}
          >
            <Key className="w-4 h-4" />
            API配置
          </button>
          <button
            onClick={() => setActiveSection('cloud')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md transition-all ${
              activeSection === 'cloud'
                ? 'bg-white dark:bg-gray-700 text-purple-600 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
            }`}
          >
            <Cloud className="w-4 h-4" />
            云算力
          </button>
        </div>

        {/* 功能内容区域 */}
        {activeSection === 'content' && <ContentManager />}
        
        {activeSection === 'api' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* 左侧：API配置管理 */}
            <div className="space-y-6">
              {/* API配置列表 */}
              <div className={`rounded-2xl p-6 ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg transition-all duration-300`}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold flex items-center">
                    <Key className="mr-2 text-indigo-500" />
                    API配置管理
                  </h2>
                  <button
                    onClick={() => setIsAddingConfig(true)}
                    className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    添加配置
                  </button>
                </div>

                {/* 配置列表 */}
                <div className="space-y-3">
                  {apiConfigs.map((config) => (
                    <motion.div
                      key={config.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 rounded-lg border transition-all duration-300 ${
                        isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center mb-2">
                            <h3 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                              {config.modelName}
                            </h3>
                            <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                              config.isActive
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              {config.isActive ? '活跃' : '未激活'}
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 text-sm">
                            <span className={`flex items-center ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              <Server className="w-4 h-4 mr-1" size={14} />
                              {config.provider}
                            </span>
                            {config.lastTested && (
                              <span className={`flex items-center ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                <Monitor className="w-4 h-4 mr-1" size={14} />
                                测试于 {new Date(config.lastTested).toLocaleTimeString()}
                              </span>
                            )}
                            {config.testStatus && (
                              <span className={`flex items-center ${
                                config.testStatus === 'success'
                                  ? 'text-green-600'
                                  : 'text-red-600'
                              }`}>
                                {config.testStatus === 'success' ? '✓' : '✗'} {config.testStatus === 'success' ? '成功' : '失败'}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleTestApi(config)}
                            disabled={testingApi === config.id}
                            className={`p-2 rounded-lg transition-colors ${
                              testingApi === config.id
                                ? 'opacity-50 cursor-not-allowed'
                                : isDark
                                ? 'hover:bg-gray-600'
                                : 'hover:bg-gray-100'
                            }`}
                          >
                            <RefreshCw className={`w-4 h-4 ${testingApi === config.id ? 'animate-spin' : ''}`} />
                          </button>
                          <button
                            onClick={() => toggleApiKeyVisibility(config.id)}
                            className={`p-2 rounded-lg transition-colors ${
                              isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-100'
                            }`}
                          >
                            {showApiKeys[config.id] ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDeleteConfig(config.id)}
                            className={`p-2 rounded-lg transition-colors text-red-500 ${
                              isDark ? 'hover:bg-red-900/20' : 'hover:bg-red-50'
                            }`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      {/* API密钥显示 */}
                      <AnimatePresence>
                        {showApiKeys[config.id] && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className={`mt-3 p-3 rounded-lg ${
                              isDark ? 'bg-gray-600' : 'bg-gray-100'
                            }`}
                          >
                            <p className={`text-xs font-mono ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                              {config.apiKey}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </div>

                {/* 添加配置表单 */}
                <AnimatePresence>
                  {isAddingConfig && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className={`mt-6 p-4 rounded-lg border ${
                        isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <h3 className="text-lg font-bold mb-4">添加新的API配置</h3>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">选择AI模型</label>
                          <select
                            value={newConfig.modelId}
                            onChange={(e) => setNewConfig({ ...newConfig, modelId: e.target.value })}
                            className={`w-full px-4 py-2 rounded-lg border ${
                              isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300'
                            } focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all`}
                          >
                            <option value="">请选择模型</option>
                            {models.map((model) => (
                              <option key={model.id} value={model.id}>
                                {model.name} ({model.provider})
                              </option>
                            ))}
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium mb-2">API密钥</label>
                          <input
                            type="password"
                            value={newConfig.apiKey}
                            onChange={(e) => setNewConfig({ ...newConfig, apiKey: e.target.value })}
                            placeholder="输入API密钥"
                            className={`w-full px-4 py-2 rounded-lg border ${
                              isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300'
                            } focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all`}
                          />
                        </div>
                      </div>
                      
                      <div className="flex space-x-3 mt-6">
                        <button
                          onClick={() => {
                            setIsAddingConfig(false);
                            setNewConfig({ modelId: '', apiKey: '' });
                          }}
                          className={`flex-1 px-4 py-2 rounded-lg ${
                            isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'
                          } transition-colors`}
                        >
                          取消
                        </button>
                        <button
                          onClick={handleAddConfig}
                          className="flex-1 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
                        >
                          添加配置
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* 右侧：云算力需求说明 */}
            <div className="space-y-6">
              {/* 云算力概述 */}
              <div className={`rounded-2xl p-6 ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg transition-all duration-300`}>
                <h3 className="text-xl font-bold mb-4 flex items-center">
                  <Cloud className="mr-2 text-indigo-500" />
                  云算力需求概述
                </h3>
                
                <div className={`p-4 rounded-lg ${isDark ? 'bg-blue-900/20 border border-blue-800' : 'bg-blue-50 border border-blue-100'} mb-4`}>
                  <div className="flex items-start">
                    <Info className="mr-2 text-blue-500 mt-0.5 flex-shrink-0" size={16} />
                    <div>
                      <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-1">
                        云算力配置说明
                      </p>
                      <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                        为了获得最佳性能，建议根据AI模型的需求选择合适的云服务器配置。不同的模型对CPU、内存和GPU的要求不同。
                      </p>
                    </div>
                  </div>
                </div>

                {/* 云算力需求表格 */}
                <div className="space-y-4">
                  {cloudRequirements.map((req) => {
                    const hasConfig = apiConfigs.some(config => config.modelId === req.modelId);
                    return (
                      <motion.div
                        key={req.modelId}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`p-4 rounded-lg border ${
                          hasConfig 
                            ? isDark ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-100'
                            : isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'
                        } transition-all duration-300`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-medium flex items-center">
                              {req.modelName}
                              {hasConfig && (
                                <Check className="w-4 h-4 text-green-600 ml-2" />
                              )}
                            </h4>
                            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              {req.description}
                            </p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className={`font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                              最低配置
                            </span>
                            <div className={`mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              <div>CPU: {req.minCPU}</div>
                              <div>内存: {req.minRAM}</div>
                              {req.minGPU && <div>GPU: {req.minGPU}</div>}
                            </div>
                          </div>
                          <div>
                            <span className={`font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                              推荐配置
                            </span>
                            <div className={`mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              <div>CPU: {req.recommendedCPU}</div>
                              <div>内存: {req.recommendedRAM}</div>
                              {req.recommendedGPU && <div>GPU: {req.recommendedGPU}</div>}
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                          <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            预估成本: <span className="font-medium">{req.estimatedCostPerHour}/小时</span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* 部署建议 */}
              <div className={`rounded-2xl p-6 ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg transition-all duration-300`}>
                <h3 className="text-xl font-bold mb-4 flex items-center">
                  <Shield className="mr-2 text-indigo-500" />
                  部署建议
                </h3>
                
                <div className="space-y-4">
                  <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <h4 className="font-medium mb-2 flex items-center">
                      <Cpu className="mr-2 text-indigo-500" size={16} />
                      服务器选择建议
                    </h4>
                    <ul className={`text-sm space-y-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      <li>• 对于纯文本模型，推荐使用4核8G配置</li>
                      <li>• 对于图像生成模型，必须选择GPU加速实例</li>
                      <li>• 建议选择云服务商的AI优化型实例</li>
                      <li>• 考虑使用按需计费以节省成本</li>
                    </ul>
                  </div>
                  
                  <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <h4 className="font-medium mb-2 flex items-center">
                      <Wifi className="mr-2 text-indigo-500" size={16} />
                      网络和安全配置
                    </h4>
                    <ul className={`text-sm space-y-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      <li>• 确保服务器可以访问AI提供商API</li>
                      <li>• 配置防火墙规则，仅开放必要端口</li>
                      <li>• 使用HTTPS加密API密钥传输</li>
                      <li>• 定期更新系统和依赖包</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPage;