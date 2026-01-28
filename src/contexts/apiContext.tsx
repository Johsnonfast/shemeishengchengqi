import React, { createContext, useContext, ReactNode, useState } from 'react';

// 定义模型类型
export interface AIModel {
  id: string;
  name: string;
  provider: string;
  type: 'image' | 'text' | 'multimodal';
  description: string;
  maxTokens?: number;
  supportedFormats?: string[];
  costPerRequest?: number;
}

// 定义API密钥类型
export interface APIKey {
  id: string;
  provider: string;
  key: string;
  isActive: boolean;
  createdAt: string;
  lastUsed?: string;
}

// API上下文状态
export interface APIState {
  selectedModel: AIModel | null;
  apiKeys: APIKey[];
  isLoading: boolean;
  error: string | null;
}

// API上下文操作
export interface APIActions {
  setSelectedModel: (model: AIModel | null) => void;
  setApiKey: (provider: string, key: string) => void;
  removeApiKey: (provider: string) => void;
  getCurrentApiKey: (provider: string) => string | null;
  testApiKey: (provider: string, key: string) => Promise<boolean>;
  refreshApiKeys: () => void;
}

// 默认模型列表
const defaultModels: AIModel[] = [
  {
    id: 'dall-e-3',
    name: 'DALL-E 3',
    provider: 'openai',
    type: 'image',
    description: 'OpenAI最先进的图像生成模型',
    supportedFormats: ['png', 'jpg', 'webp'],
    costPerRequest: 0.04
  },
  {
    id: 'gpt-4-vision',
    name: 'GPT-4 Vision',
    provider: 'openai',
    type: 'multimodal',
    description: '支持图像理解的文本生成模型',
    maxTokens: 4096,
    costPerRequest: 0.03
  },
  {
    id: 'claude-3',
    name: 'Claude 3',
    provider: 'anthropic',
    type: 'text',
    description: 'Anthropic的先进对话模型',
    maxTokens: 8192,
    costPerRequest: 0.015
  },
  {
    id: 'stable-diffusion',
    name: 'Stable Diffusion',
    provider: 'stability',
    type: 'image',
    description: '开源图像生成模型',
    supportedFormats: ['png', 'jpg'],
    costPerRequest: 0.01
  }
];

// 创建API上下文
const APIContext = createContext<{
  state: APIState;
  actions: APIActions;
  models: AIModel[];
} | null>(null);

// API Provider组件
export function APIProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<APIState>({
    selectedModel: defaultModels[0], // 默认选择第一个模型
    apiKeys: [],
    isLoading: false,
    error: null,
  });

  // 从localStorage加载API密钥
  React.useEffect(() => {
    const savedKeys = localStorage.getItem('api_keys');
    if (savedKeys) {
      try {
        const keys: APIKey[] = JSON.parse(savedKeys);
        setState(prev => ({ ...prev, apiKeys: keys }));
      } catch (error) {
        console.error('加载API密钥失败:', error);
      }
    }
  }, []);

  // 保存API密钥到localStorage
  const saveApiKeys = (keys: APIKey[]) => {
    localStorage.setItem('api_keys', JSON.stringify(keys));
    setState(prev => ({ ...prev, apiKeys: keys }));
  };

  // 选择模型
  const setSelectedModel = (model: AIModel | null) => {
    setState(prev => ({ ...prev, selectedModel: model }));
  };

  // 设置API密钥
  const setApiKey = (provider: string, key: string) => {
    const newKey: APIKey = {
      id: `${provider}-${Date.now()}`,
      provider,
      key,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const existingKeyIndex = state.apiKeys.findIndex(k => k.provider === provider);
    let updatedKeys: APIKey[];

    if (existingKeyIndex >= 0) {
      updatedKeys = [...state.apiKeys];
      updatedKeys[existingKeyIndex] = newKey;
    } else {
      updatedKeys = [...state.apiKeys, newKey];
    }

    saveApiKeys(updatedKeys);
  };

  // 删除API密钥
  const removeApiKey = (provider: string) => {
    const updatedKeys = state.apiKeys.filter(k => k.provider !== provider);
    saveApiKeys(updatedKeys);
  };

  // 获取当前API密钥
  const getCurrentApiKey = (provider: string): string | null => {
    const key = state.apiKeys.find(k => k.provider === provider && k.isActive);
    return key ? key.key : null;
  };

  // 测试API密钥
  const testApiKey = async (provider: string, key: string): Promise<boolean> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // 模拟API密钥验证（实际应该调用真实API）
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 简单验证：检查key格式
      const isValid = key.length > 10 && !key.includes(' ');
      
      if (!isValid) {
        setState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: 'API密钥格式不正确' 
        }));
        return false;
      }

      setState(prev => ({ ...prev, isLoading: false }));
      return true;
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: 'API密钥验证失败' 
      }));
      return false;
    }
  };

  // 刷新API密钥
  const refreshApiKeys = () => {
    // 这里可以实现从服务器刷新API密钥的逻辑
    console.log('刷新API密钥');
  };

  const actions: APIActions = {
    setSelectedModel,
    setApiKey,
    removeApiKey,
    getCurrentApiKey,
    testApiKey,
    refreshApiKeys,
  };

  const value = {
    state,
    actions,
    models: defaultModels,
  };

  return (
    <APIContext.Provider value={value}>
      {children}
    </APIContext.Provider>
  );
}

// useAPI Hook
export function useAPI() {
  const context = useContext(APIContext);
  if (!context) {
    throw new Error('useAPI must be used within an APIProvider');
  }
  return context;
}

// 便捷hooks
export function useSelectedModel() {
  return useAPI().state.selectedModel;
}

export function useApiKeys() {
  return useAPI().state.apiKeys;
}

export function useModels() {
  return useAPI().models;
}

// 模型相关工具函数
export const getModelsByType = (type: 'image' | 'text' | 'multimodal', models: AIModel[]) => {
  return models.filter(model => model.type === type);
};

export const getModelById = (id: string, models: AIModel[]) => {
  return models.find(model => model.id === id);
};

export const getProviderApiKey = (provider: string, apiKeys: APIKey[]) => {
  const key = apiKeys.find(k => k.provider === provider && k.isActive);
  return key ? key.key : null;
};