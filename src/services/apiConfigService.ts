// API配置服务 - 与数据库交互的服务层
const API_BASE_URL = process.env.NODE_ENV === 'production' ? '' : 'http://localhost:8080';

export interface ApiConfig {
  id: string;
  modelId: string;
  modelName: string;
  provider: string;
  apiKey: string;
  isActive: boolean;
  lastTested?: string;
  testStatus?: string;
  testResult?: any;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateApiConfigRequest {
  modelId: string;
  modelName: string;
  provider: string;
  apiKey: string;
  isActive?: boolean;
}

export interface UpdateApiConfigRequest {
  modelName?: string;
  provider?: string;
  apiKey?: string;
  isActive?: boolean;
  testStatus?: string;
  testResult?: any;
}

class ApiConfigService {
  private getHeaders() {
    return {
      'Content-Type': 'application/json',
    };
  }

  async getConfigs(options: {
    page?: number;
    limit?: number;
    provider?: string;
    isActive?: boolean;
  } = {}): Promise<ApiConfig[]> {
    const params = new URLSearchParams();
    if (options.page !== undefined) params.append('page', options.page.toString());
    if (options.limit !== undefined) params.append('limit', options.limit.toString());
    if (options.provider) params.append('provider', options.provider);
    if (options.isActive !== undefined) params.append('isActive', options.isActive.toString());

    const response = await fetch(`${API_BASE_URL}/api/admin/configs?${params}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch configs: ${response.statusText}`);
    }

    return response.json();
  }

  async getConfigById(id: string): Promise<ApiConfig> {
    const response = await fetch(`${API_BASE_URL}/api/admin/configs/${id}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch config: ${response.statusText}`);
    }

    return response.json();
  }

  async createConfig(config: CreateApiConfigRequest): Promise<ApiConfig> {
    const response = await fetch(`${API_BASE_URL}/api/admin/configs`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new Error(`Failed to create config: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  }

  async updateConfig(id: string, config: UpdateApiConfigRequest): Promise<ApiConfig> {
    const response = await fetch(`${API_BASE_URL}/api/admin/configs/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new Error(`Failed to update config: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  }

  async deleteConfig(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/admin/configs/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to delete config: ${response.statusText}`);
    }
  }

  async testConfig(id: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/api/admin/configs/${id}/test`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      throw new Error(`Failed to test config: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  }

  async toggleConfig(id: string): Promise<ApiConfig> {
    const response = await fetch(`${API_BASE_URL}/api/admin/configs/${id}/toggle`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      throw new Error(`Failed to toggle config: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  }

  async getActiveConfigs(): Promise<ApiConfig[]> {
    return this.getConfigs({ isActive: true });
  }

  // 获取可用的模型选项
  async getModelOptions(): Promise<{ id: string; modelId: string; modelName: string; provider: string }[]> {
    const configs = await this.getActiveConfigs();
    return configs.map(config => ({
      id: config.id,
      modelId: config.modelId,
      modelName: config.modelName,
      provider: config.provider
    }));
  }

  // 根据provider分组获取配置
  async getConfigsByProvider(): Promise<{ [provider: string]: ApiConfig[] }> {
    const configs = await this.getConfigs();
    return configs.reduce((acc, config) => {
      if (!acc[config.provider]) {
        acc[config.provider] = [];
      }
      acc[config.provider].push(config);
      return acc;
    }, {} as { [provider: string]: ApiConfig[] });
  }

  // 验证API Key格式
  validateApiKey(provider: string, apiKey: string): { isValid: boolean; message?: string } {
    if (!apiKey || apiKey.trim() === '') {
      return { isValid: false, message: 'API Key不能为空' };
    }

    // 基本的格式验证
    switch (provider.toLowerCase()) {
      case 'openai':
        if (!apiKey.startsWith('sk-')) {
          return { isValid: false, message: 'OpenAI API Key应以sk-开头' };
        }
        if (apiKey.length < 20) {
          return { isValid: false, message: 'OpenAI API Key长度不够' };
        }
        break;
      case 'anthropic':
        if (!apiKey.startsWith('sk-ant-')) {
          return { isValid: false, message: 'Anthropic API Key应以sk-ant-开头' };
        }
        break;
      case 'google':
        if (apiKey.length < 20) {
          return { isValid: false, message: 'Google API Key长度不够' };
        }
        break;
    }

    return { isValid: true };
  }
}

export const apiConfigService = new ApiConfigService();

// React Hook for API Config Management
import { useState, useCallback } from 'react';

export function useApiConfig() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getConfigs = useCallback(async (options?: Parameters<typeof apiConfigService.getConfigs>[0]) => {
    setLoading(true);
    setError(null);
    try {
      return await apiConfigService.getConfigs(options);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const createConfig = useCallback(async (config: CreateApiConfigRequest) => {
    setLoading(true);
    setError(null);
    try {
      return await apiConfigService.createConfig(config);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateConfig = useCallback(async (id: string, config: UpdateApiConfigRequest) => {
    setLoading(true);
    setError(null);
    try {
      return await apiConfigService.updateConfig(id, config);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteConfig = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await apiConfigService.deleteConfig(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const testConfig = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      return await apiConfigService.testConfig(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleConfig = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      return await apiConfigService.toggleConfig(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    getConfigs,
    createConfig,
    updateConfig,
    deleteConfig,
    testConfig,
    toggleConfig,
    validateApiKey: apiConfigService.validateApiKey.bind(apiConfigService),
  };
}