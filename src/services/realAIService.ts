/**
 * 真实 AI API 调用服务
 * 支持多个 AI 供应商：DeepSeek、OpenAI、Claude、Google Gemini 等
 */

import OpenAI from 'openai';
import { toast } from 'sonner';

// ============================================================
// ⚠️ 重要配置区域 - 新增 AI 供应商请在此添加
// ============================================================

/**
 * AI 供应商配置接口
 */
interface ProviderConfig {
  name: string;
  baseURL: string;
  defaultModel: string;
  models: string[];
  supports: {
    chat: boolean;
    imageGeneration: boolean;
    embedding: boolean;
  };
}

/**
 * 所有支持的 AI 供应商配置
 */
export const AI_PROVIDERS: Record<string, ProviderConfig> = {
  // -----------------------------------------------------------
  // DeepSeek 配置
  // -----------------------------------------------------------
  deepseek: {
    name: 'DeepSeek',
    baseURL: 'https://api.deepseek.com',
    defaultModel: 'deepseek-chat',
    models: [
      'gpt-4o',
      'gpt-4o-mini',
      'gpt-4-turbo',
      'gpt-3.5-turbo',
      'dall-e-3',
      'dall-e-2',
    ],
    supports: {
      chat: true,
      imageGeneration: true,
      embedding: true
    }
  },

  // -----------------------------------------------------------
  // Claude (Anthropic) 配置
  // -----------------------------------------------------------
  claude: {
    name: 'Claude',
    baseURL: 'https://api.anthropic.com/v1',
    defaultModel: 'claude-3-5-sonnet-20241022',
    models: [
      'claude-3-5-sonnet-20241022',
      'claude-3-5-haiku-20241022',
      'claude-3-opus-20240229',
      'claude-3-sonnet-20240229',
      'claude-3-haiku-20240307',
    ],
    supports: {
      chat: true,
      imageGeneration: false,
      embedding: false
    }
  },

  // -----------------------------------------------------------
  // Google Gemini 配置
  // -----------------------------------------------------------
  gemini: {
    name: 'Gemini',
    baseURL: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-1.5-pro',
    models: [
      'gemini-2.0-flash-thinking-exp',
      'gemini-2.0-flash-exp',
      'gemini-1.5-pro',
      'gemini-1.5-flash',
    ],
    supports: {
      chat: true,
      imageGeneration: false,
      embedding: false
    }
  },
};

// ============================================================
// 服务类定义
// ============================================================

/**
 * 聊天消息接口
 */
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * 聊天请求参数
 */
export interface ChatRequest {
  provider: string;          // 供应商标识（如 'deepseek', 'openai'）
  apiKey: string;            // API 密钥
  model?: string;            // 模型名称（可选，默认使用供应商默认模型）
  messages: ChatMessage[];   // 聊天消息列表
  temperature?: number;      // 温度参数（0-2）
  maxTokens?: number;        // 最大 token 数
  stream?: boolean;          // 是否流式输出
}

/**
 * 聊天响应结果
 */
export interface ChatResponse {
  success: boolean;
  message?: string;
  error?: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  model?: string;
}

/**
 * 图像生成请求参数
 */
export interface ImageGenerationRequest {
  provider: string;
  apiKey: string;
  prompt: string;
  model?: string;
  size?: string;
  quality?: string;
  n?: number;
}

/**
 * 图像生成响应结果
 */
export interface ImageGenerationResponse {
  success: boolean;
  images?: string[];
  error?: string;
  revisedPrompt?: string;
}

/**
 * 真实 AI 服务类
 */
class RealAIService {
  private instances: Map<string, OpenAI> = new Map();

  /**
   * 获取或创建 OpenAI 客户端实例
   */
  private getClient(provider: string, apiKey: string): OpenAI {
    const cacheKey = `${provider}:${apiKey}`;
    
    if (this.instances.has(cacheKey)) {
      return this.instances.get(cacheKey)!;
    }

    const config = AI_PROVIDERS[provider];
    if (!config) {
      throw new Error(`不支持的供应商: ${provider}`);
    }

    const client = new OpenAI({
      baseURL: config.baseURL,
      apiKey: apiKey,
    });

    this.instances.set(cacheKey, client);
    return client;
  }

  /**
   * 发送聊天请求（核心方法）
   * 
   * 使用示例 - DeepSeek:
   * const response = await realAIService.chat({
   *   provider: 'deepseek',
   *   apiKey: 'your-deepseek-api-key',
   *   messages: [
   *     { role: 'system', content: 'You are a helpful assistant.' },
   *     { role: 'user', content: 'Hello!' }
   *   ],
   *   model: 'deepseek-chat'
   * });
   */
  async chat(request: ChatRequest): Promise<ChatResponse> {
    try {
      const { provider, apiKey, model, messages, temperature = 0.7, maxTokens = 1000 } = request;

      const config = AI_PROVIDERS[provider];
      if (!config) {
        throw new Error(`不支持的供应商: ${provider}`);
      }

      if (!config.supports.chat) {
        throw new Error(`${config.name} 不支持对话功能`);
      }

      const client = this.getClient(provider, apiKey);

      // 调用聊天 API
      const completion = await client.chat.completions.create({
        model: model || config.defaultModel,
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        temperature,
        max_tokens: maxTokens,
      });

      // 提取响应内容
      const content = completion.choices[0]?.message?.content;

      if (!content) {
        throw new Error('API 返回了空响应');
      }

      return {
        success: true,
        message: content,
        usage: {
          promptTokens: completion.usage?.prompt_tokens || 0,
          completionTokens: completion.usage?.completion_tokens || 0,
          totalTokens: completion.usage?.total_tokens || 0,
        },
        model: completion.model,
      };

    } catch (error: any) {
      console.error('AI 聊天请求失败:', error);

      let errorMessage = '聊天请求失败';
      
      if (error.message) {
        errorMessage = error.message;
      }

      if (error.status === 401) {
        errorMessage = 'API 密钥无效，请检查配置';
      } else if (error.status === 429) {
        errorMessage = '请求过于频繁，请稍后重试';
      } else if (error.status === 500) {
        errorMessage = '服务器错误，请稍后重试';
      }

      toast.error(errorMessage);

      return {
        success: false,
        error: errorMessage
      };
    }
  }

  /**
   * 生成图像（仅支持支持图像生成的供应商）
   */
  async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
    try {
      const { provider, apiKey, model, prompt, size = '1024x1024', quality = 'standard', n = 1 } = request;

      const config = AI_PROVIDERS[provider];
      if (!config) {
        throw new Error(`不支持的供应商: ${provider}`);
      }

      if (!config.supports.imageGeneration) {
        throw new Error(`${config.name} 不支持图像生成功能`);
      }

      const client = this.getClient(provider, apiKey);

      // 调用图像生成 API
      const response = await client.images.generate({
        model: model || config.models.find(m => m.includes('dall-e')) || 'dall-e-3',
        prompt,
        size,
        quality,
        n,
      });

      const images = response.data.map(img => img.url);

      return {
        success: true,
        images,
        revisedPrompt: response.data[0]?.revised_prompt,
      };

    } catch (error: any) {
      console.error('图像生成失败:', error);

      let errorMessage = '图像生成失败';
      
      if (error.message) {
        errorMessage = error.message;
      }

      if (error.status === 401) {
        errorMessage = 'API 密钥无效，请检查配置';
      } else if (error.status === 429) {
        errorMessage = '请求过于频繁，请稍后重试';
      }

      toast.error(errorMessage);

      return {
        success: false,
        error: errorMessage
      };
    }
  }

  /**
   * 测试 API 连接
   */
  async testConnection(provider: string, apiKey: string): Promise<boolean> {
    try {
      const response = await this.chat({
        provider,
        apiKey,
        messages: [
          { role: 'user', content: 'Hello' }
        ],
        maxTokens: 10,
      });

      return response.success;
    } catch (error) {
      console.error('连接测试失败:', error);
      return false;
    }
  }

  /**
   * 获取支持的供应商列表
   */
  getSupportedProviders(): string[] {
    return Object.keys(AI_PROVIDERS);
  }

  /**
   * 获取供应商配置
   */
  getProviderConfig(provider: string): ProviderConfig | null {
    return AI_PROVIDERS[provider] || null;
  }
}

// 导出单例
export const realAIService = new RealAIService();

// 导出便捷函数
export const chatWithAI = (request: ChatRequest) => realAIService.chat(request);
export const generateImage = (request: ImageGenerationRequest) => realAIService.generateImage(request);
export const testAIConnection = (provider: string, apiKey: string) => realAIService.testConnection(provider, apiKey);
