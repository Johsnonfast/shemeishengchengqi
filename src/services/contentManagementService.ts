// 页面内容配置服务
export interface PageContent {
  id: string;
  page: string;
  section: string;
  type: 'text' | 'title' | 'description' | 'button' | 'placeholder';
  content: string;
  isActive: boolean;
  lastModified: Date;
  modifiedBy: string;
}

export interface CloudProvider {
  id: string;
  name: string;
  type: 'openai' | 'anthropic' | 'google' | 'azure' | 'aws' | 'custom';
  config: {
    apiKey: string;
    baseUrl?: string;
    model?: string;
    maxTokens?: number;
    temperature?: number;
  };
  status: 'active' | 'inactive' | 'error';
  lastTested?: Date;
  testResult?: any;
  rateLimit?: {
    requestsPerMinute: number;
    tokensPerMinute: number;
  };
  cost?: {
    inputTokens: number;
    outputTokens: number;
    currency: string;
  };
}

// 模拟页面内容数据
const DEFAULT_PAGE_CONTENTS: PageContent[] = [
  // 首页内容
  {
    id: 'home-hero-title',
    page: 'home',
    section: 'hero',
    type: 'title',
    content: 'AI驱动的内容创作平台',
    isActive: true,
    lastModified: new Date(),
    modifiedBy: 'admin'
  },
  {
    id: 'home-hero-subtitle',
    page: 'home',
    section: 'hero',
    type: 'description',
    content: '智能生成电商图片、社媒文案，让内容创作更简单高效',
    isActive: true,
    lastModified: new Date(),
    modifiedBy: 'admin'
  },
  {
    id: 'home-product-input-placeholder',
    page: 'home',
    section: 'generator',
    type: 'placeholder',
    content: '描述您想要生成的产品或内容...',
    isActive: true,
    lastModified: new Date(),
    modifiedBy: 'admin'
  },
  // AI聊天页面
  {
    id: 'chat-welcome-message',
    page: 'ai-chat',
    section: 'welcome',
    type: 'text',
    content: '我是您的AI助手，可以帮助您生成各种内容。请问有什么可以帮助您的吗？',
    isActive: true,
    lastModified: new Date(),
    modifiedBy: 'admin'
  },
  {
    id: 'chat-input-placeholder',
    page: 'ai-chat',
    section: 'input',
    type: 'placeholder',
    content: '请输入您的问题或需求...',
    isActive: true,
    lastModified: new Date(),
    modifiedBy: 'admin'
  },
  // 管理页面
  {
    id: 'admin-page-title',
    page: 'admin',
    section: 'header',
    type: 'title',
    content: '系统管理后台',
    isActive: true,
    lastModified: new Date(),
    modifiedBy: 'admin'
  },
  // 标题文案页面
  {
    id: 'batch-title-page-title',
    page: 'batch-title',
    section: 'header',
    type: 'title',
    content: '批量社媒标题生成器',
    isActive: true,
    lastModified: new Date(),
    modifiedBy: 'admin'
  },
  {
    id: 'batch-title-page-subtitle',
    page: 'batch-title',
    section: 'header',
    type: 'description',
    content: '一键生成多平台社媒内容，提升传播效果',
    isActive: true,
    lastModified: new Date(),
    modifiedBy: 'admin'
  }
];

// 模拟云提供商数据
const DEFAULT_CLOUD_PROVIDERS: CloudProvider[] = [
  {
    id: 'openai-gpt4',
    name: 'OpenAI GPT-4',
    type: 'openai',
    config: {
      apiKey: '',
      model: 'gpt-4',
      maxTokens: 4096,
      temperature: 0.7
    },
    status: 'inactive',
    rateLimit: {
      requestsPerMinute: 500,
      tokensPerMinute: 150000
    },
    cost: {
      inputTokens: 0.00003,
      outputTokens: 0.00006,
      currency: 'USD'
    }
  },
  {
    id: 'anthropic-claude',
    name: 'Anthropic Claude',
    type: 'anthropic',
    config: {
      apiKey: '',
      model: 'claude-3-sonnet',
      maxTokens: 4096,
      temperature: 0.7
    },
    status: 'inactive',
    rateLimit: {
      requestsPerMinute: 1000,
      tokensPerMinute: 200000
    },
    cost: {
      inputTokens: 0.000003,
      outputTokens: 0.000015,
      currency: 'USD'
    }
  },
  {
    id: 'google-gemini',
    name: 'Google Gemini',
    type: 'google',
    config: {
      apiKey: '',
      model: 'gemini-pro',
      maxTokens: 4096,
      temperature: 0.7
    },
    status: 'inactive',
    rateLimit: {
      requestsPerMinute: 60,
      tokensPerMinute: 32000
    },
    cost: {
      inputTokens: 0.0000005,
      outputTokens: 0.0000015,
      currency: 'USD'
    }
  }
];

class ContentManagementService {
  private pageContents: PageContent[] = [...DEFAULT_PAGE_CONTENTS];
  private cloudProviders: CloudProvider[] = [...DEFAULT_CLOUD_PROVIDERS];

  // 页面内容管理
  async getPageContents(page?: string): Promise<PageContent[]> {
    if (page) {
      return this.pageContents.filter(content => content.page === page);
    }
    return this.pageContents;
  }

  async getPageContent(id: string): Promise<PageContent | null> {
    return this.pageContents.find(content => content.id === id) || null;
  }

  async updatePageContent(id: string, updates: Partial<PageContent>): Promise<PageContent> {
    const index = this.pageContents.findIndex(content => content.id === id);
    if (index === -1) {
      throw new Error('Content not found');
    }

    this.pageContents[index] = {
      ...this.pageContents[index],
      ...updates,
      lastModified: new Date(),
      modifiedBy: 'admin' // 在实际应用中应该从用户上下文获取
    };

    return this.pageContents[index];
  }

  async createPageContent(content: Omit<PageContent, 'id' | 'lastModified' | 'modifiedBy'>): Promise<PageContent> {
    const newContent: PageContent = {
      ...content,
      id: `${content.page}-${content.section}-${Date.now()}`,
      lastModified: new Date(),
      modifiedBy: 'admin'
    };

    this.pageContents.push(newContent);
    return newContent;
  }

  async deletePageContent(id: string): Promise<void> {
    const index = this.pageContents.findIndex(content => content.id === id);
    if (index === -1) {
      throw new Error('Content not found');
    }
    this.pageContents.splice(index, 1);
  }

  async toggleContentActive(id: string): Promise<PageContent> {
    const content = await this.getPageContent(id);
    if (!content) {
      throw new Error('Content not found');
    }

    return this.updatePageContent(id, { isActive: !content.isActive });
  }

  // 云提供商管理
  async getCloudProviders(): Promise<CloudProvider[]> {
    return this.cloudProviders;
  }

  async getCloudProvider(id: string): Promise<CloudProvider | null> {
    return this.cloudProviders.find(provider => provider.id === id) || null;
  }

  async createCloudProvider(provider: Omit<CloudProvider, 'id'>): Promise<CloudProvider> {
    const newProvider: CloudProvider = {
      ...provider,
      id: `${provider.type}-${Date.now()}`
    };

    this.cloudProviders.push(newProvider);
    return newProvider;
  }

  async updateCloudProvider(id: string, updates: Partial<CloudProvider>): Promise<CloudProvider> {
    const index = this.cloudProviders.findIndex(provider => provider.id === id);
    if (index === -1) {
      throw new Error('Provider not found');
    }

    this.cloudProviders[index] = {
      ...this.cloudProviders[index],
      ...updates
    };

    return this.cloudProviders[index];
  }

  async deleteCloudProvider(id: string): Promise<void> {
    const index = this.cloudProviders.findIndex(provider => provider.id === id);
    if (index === -1) {
      throw new Error('Provider not found');
    }
    this.cloudProviders.splice(index, 1);
  }

  async testCloudProvider(id: string): Promise<{ success: boolean; result?: any; error?: string }> {
    const provider = await this.getCloudProvider(id);
    if (!provider) {
      throw new Error('Provider not found');
    }

    try {
      // 这里应该是实际的API调用测试
      // 现在使用模拟测试
      const testResult = await this.simulateProviderTest(provider);
      
      // 更新提供商状态
      await this.updateCloudProvider(id, {
        status: testResult.success ? 'active' : 'error',
        lastTested: new Date(),
        testResult: testResult.result || testResult.error
      });

      return testResult;
    } catch (error) {
      await this.updateCloudProvider(id, {
        status: 'error',
        lastTested: new Date(),
        testResult: error instanceof Error ? error.message : 'Unknown error'
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async simulateProviderTest(provider: CloudProvider): Promise<{ success: boolean; result?: any }> {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 模拟测试结果
    if (provider.config.apiKey) {
      return {
        success: true,
        result: {
          model: provider.config.model,
          latency: Math.floor(Math.random() * 1000) + 500,
          responseTime: new Date().toISOString()
        }
      };
    } else {
      throw new Error('API Key is required');
    }
  }

  async getProviderStats(id: string): Promise<{
    totalRequests: number;
    totalTokens: number;
    totalCost: number;
    avgLatency: number;
    successRate: number;
  }> {
    // 模拟统计数据
    return {
      totalRequests: Math.floor(Math.random() * 10000),
      totalTokens: Math.floor(Math.random() * 1000000),
      totalCost: Math.random() * 100,
      avgLatency: Math.floor(Math.random() * 1000) + 200,
      successRate: 95 + Math.random() * 5
    };
  }

  // 配置管理
  async getGlobalConfig(): Promise<{
    siteName: string;
    siteDescription: string;
    contactEmail: string;
    defaultModel: string;
    maxGenerationPerDay: number;
    enableAnalytics: boolean;
  }> {
    return {
      siteName: 'AI内容创作平台',
      siteDescription: '智能生成电商图片、社媒文案的AI平台',
      contactEmail: 'admin@example.com',
      defaultModel: 'gpt-4',
      maxGenerationPerDay: 100,
      enableAnalytics: true
    };
  }

  async updateGlobalConfig(config: any): Promise<void> {
    // 在实际应用中，这里会更新配置到数据库
    console.log('Global config updated:', config);
  }
}

export const contentManagementService = new ContentManagementService();

// React Hook for content management
import { useState } from 'react';

export function useContentManagement() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getContents = async (page?: string) => {
    setLoading(true);
    setError(null);
    try {
      return await contentManagementService.getPageContents(page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const updateContent = async (id: string, updates: Partial<PageContent>) => {
    setLoading(true);
    setError(null);
    try {
      return await contentManagementService.updatePageContent(id, updates);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getProviders = async () => {
    setLoading(true);
    setError(null);
    try {
      return await contentManagementService.getCloudProviders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const testProvider = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      return await contentManagementService.testCloudProvider(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getContents,
    updateContent,
    getProviders,
    testProvider
  };
}