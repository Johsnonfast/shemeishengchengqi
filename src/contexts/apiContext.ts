import React, { createContext, useState, useEffect, ReactNode } from "react";

// 定义支持的AI模型类型
export type AIModel = {
  id: string;
  name: string;
  provider: string;
  description: string;
  isDefault?: boolean;
};

// 定义API配置类型
export type APIConfig = {
  id: string;
  modelId: string;
  modelName: string;
  provider: string;
  apiKey: string;
  isActive: boolean;
  lastTested?: Date;
  testStatus?: 'success' | 'failed' | 'pending';
};

// 定义API上下文类型
export interface APIContextType {
  selectedModel: string | null;
  setSelectedModel: (modelId: string | null) => void;
  apiKeys: Record<string, string>;
  setApiKey: (modelId: string, key: string) => void;
  models: AIModel[];
  isConfigured: boolean;
  loadConfiguration: () => void;
  maskApiKey: (apiKey: string) => string;
  // 获取当前选中模型的API密钥
  getCurrentApiKey: () => string;
  // 从后端加载配置
  loadFromBackend: () => Promise<void>;
  // 保存配置到后端
  saveToBackend: () => Promise<void>;
}

// 预设的AI模型列表 - 高亮此区域以便后续添加新模型
export const defaultModels: AIModel[] = [
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "OpenAI",
    description: "功能强大的多模态模型，适合复杂的内容生成和理解任务",
    isDefault: true,
  },
  {
    id: "gpt-3.5-turbo",
    name: "GPT-3.5 Turbo",
    provider: "OpenAI",
    description: "平衡性能和速度的模型，适合日常内容创作",
  },
  {
    id: "claude-3-opus",
    name: "Claude 3 Opus",
    provider: "Anthropic",
    description: "擅长长文本处理和创意内容生成的模型，需要配置有效的API密钥才能调用云算力",
  },
  {
    id: "gemini-pro",
    name: "Gemini Pro",
    provider: "Google",
    description: "多模态模型，在视觉和文本交互方面表现出色，需要配置有效的API密钥才能调用云算力",
  },
];

// 用于显示时隐藏API密钥的函数
export const maskApiKey = (apiKey: string): string => {
  if (!apiKey) return "";
  
  // 保留前4个字符和后4个字符，中间用星号替换
  if (apiKey.length <= 8) {
    return "*".repeat(apiKey.length);
  }
  
  const prefix = apiKey.substring(0, 4);
  const suffix = apiKey.substring(apiKey.length - 4);
  return prefix + "*".repeat(apiKey.length - 8) + suffix;
};

// 创建API上下文
export const APIContext = createContext<APIContextType>({
  selectedModel: null,
  setSelectedModel: () => {},
  apiKeys: {},
  setApiKey: () => {},
  models: defaultModels,
  isConfigured: false,
  loadConfiguration: () => {},
  maskApiKey: maskApiKey,
  getCurrentApiKey: () => "",
  loadFromBackend: async () => {},
  saveToBackend: async () => {},
});

// API上下文提供者组件
export const APIProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 从本地存储加载配置（作为后备）
  const loadFromStorage = (): { 
    apiKeys: Record<string, string>;
    selectedModel: string | null;
  } => {
    try {
      const savedConfig = localStorage.getItem("apiConfiguration_backup");
      if (savedConfig) {
        return JSON.parse(savedConfig);
      }
    } catch (error) {
      console.error("Failed to load API configuration from localStorage:", error);
    }
    
    // 默认选择第一个模型
    return { 
      apiKeys: {}, 
      selectedModel: defaultModels.find(model => model.isDefault)?.id || defaultModels[0].id 
    };
  };

  const savedConfig = loadFromStorage();
  const [apiKeys, setApiKeys] = useState<Record<string, string>>(savedConfig.apiKeys);
  const [selectedModel, setSelectedModel] = useState<string | null>(savedConfig.selectedModel);
  const [models] = useState<AIModel[]>(defaultModels);
  
  // 检查是否已配置（当前选中模型的密钥是否存在）
  const isConfigured = !!selectedModel && !!apiKeys[selectedModel];
  
  // 从后端加载配置
  const loadFromBackend = async (): Promise<void> => {
    try {
      const response = await fetch('/api/admin/configs');
      if (!response.ok) {
        throw new Error('Failed to load configurations from backend');
      }
      
      const configs: APIConfig[] = await response.json();
      
      // 转换后端配置为前端格式
      const backendApiKeys: Record<string, string> = {};
      let activeModelId: string | null = null;
      
      configs.forEach(config => {
        if (config.isActive) {
          backendApiKeys[config.modelId] = config.apiKey;
          if (!activeModelId) {
            activeModelId = config.modelId;
          }
        }
      });
      
      setApiKeys(backendApiKeys);
      if (activeModelId) {
        setSelectedModel(activeModelId);
      }
    } catch (error) {
      console.error('Failed to load from backend, using local storage:', error);
      // 如果后端加载失败，使用本地存储作为后备
    }
  };
  
  // 保存配置到后端
  const saveToBackend = async (): Promise<void> => {
    try {
      const configs: APIConfig[] = Object.entries(apiKeys).map(([modelId, apiKey]) => ({
        id: `config-${modelId}`,
        modelId,
        modelName: models.find(m => m.id === modelId)?.name || modelId,
        provider: models.find(m => m.id === modelId)?.provider || 'Unknown',
        apiKey,
        isActive: true,
      }));
      
      const response = await fetch('/api/admin/configs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ configs }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to save configurations to backend');
      }
      
      // 同时保存到本地存储作为备份
      localStorage.setItem("apiConfiguration_backup", JSON.stringify({ 
        apiKeys, 
        selectedModel 
      }));
    } catch (error) {
      console.error('Failed to save to backend, saving locally:', error);
      // 如果后端保存失败，保存到本地存储
      localStorage.setItem("apiConfiguration_backup", JSON.stringify({ 
        apiKeys, 
        selectedModel 
      }));
    }
  };
  
  // 加载配置
  const loadConfiguration = () => {
    const config = loadFromStorage();
    setApiKeys(config.apiKeys);
    setSelectedModel(config.selectedModel);
    
    // 尝试从后端加载
    loadFromBackend();
  };
  
  // 为特定模型设置API密钥
  const setApiKey = (modelId: string, key: string) => {
    setApiKeys(prev => ({
      ...prev,
      [modelId]: key
    }));
  };
  
  // 获取当前选中模型的API密钥
  const getCurrentApiKey = (): string => {
    return selectedModel ? apiKeys[selectedModel] || "" : "";
  };
  
  // 初始化时加载配置
  useEffect(() => {
    loadConfiguration();
  }, []);
  
  // 监听配置变化并自动保存到后端
  useEffect(() => {
    if (Object.keys(apiKeys).length > 0) {
      saveToBackend();
    }
  }, [apiKeys, selectedModel]);
  
  return React.createElement(
    APIContext.Provider,
    {
      value: {
        selectedModel,
        setSelectedModel,
        apiKeys,
        setApiKey,
        models,
        isConfigured,
        loadConfiguration,
        maskApiKey,
        getCurrentApiKey,
        loadFromBackend,
        saveToBackend,
      }
    },
    children
  );
};