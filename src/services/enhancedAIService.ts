import { toast } from 'sonner';
import { realAIService, ChatRequest, ChatResponse, ImageGenerationResponse, ChatMessage } from './realAIService';

// 定义生成内容接口
export interface GenerationRequest {
  images: string[];
  description: string;
  model: string;
  style?: string;
  quality?: 'standard' | 'hd';
  aspectRatio?: string;
}

export interface GenerationResponse {
  success: boolean;
  imageUrl?: string;
  metadata?: {
    model: string;
    prompt: string;
    parameters: any;
    processingTime: number;
    cost?: number;
  };
  error?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ChatResponse {
  success: boolean;
  message?: ChatMessage;
  suggestions?: string[];
  error?: string;
}

class EnhancedAIService {
  private static instance: EnhancedAIService;
  private baseUrl: string;
  private apiKey: string | null = null;

  private constructor() {
    this.baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:3000';
    // 从localStorage获取API密钥
    const savedKeys = localStorage.getItem('api_keys');
    if (savedKeys) {
      try {
        const keys = JSON.parse(savedKeys);
        const openaiKey = keys.find((k: any) => k.provider === 'openai');
        if (openaiKey) {
          this.apiKey = openaiKey.key;
        }
      } catch (error) {
        console.error('加载API密钥失败:', error);
      }
    }
  }

  public static getInstance(): EnhancedAIService {
    if (!EnhancedAIService.instance) {
      EnhancedAIService.instance = new EnhancedAIService();
    }
    return EnhancedAIService.instance;
  }

  /**
   * 生成增强内容（图像生成）
   */
  async generateContent(request: GenerationRequest): Promise<GenerationResponse> {
    try {
      // 检查API密钥
      if (!this.apiKey) {
        return {
          success: false,
          error: '未设置API密钥，请在设置中配置'
        };
      }

      // 验证请求参数
      if (!request.images || request.images.length === 0) {
        return {
          success: false,
          error: '请至少上传一张图片'
        };
      }

      if (!request.description || request.description.trim().length === 0) {
        return {
          success: false,
          error: '请输入描述文字'
        };
      }

      // 构建增强的提示词
      const enhancedPrompt = this.buildEnhancedPrompt(request);
      
      // 模拟API调用（实际应该调用真实AI API）
      const response = await this.callImageGenerationAPI(enhancedPrompt, request);

      if (response.success) {
        toast.success('内容生成成功！');
        return response;
      } else {
        toast.error(response.error || '生成失败');
        return response;
      }
    } catch (error) {
      console.error('内容生成失败:', error);
      toast.error('生成失败，请稍后重试');
      return {
        success: false,
        error: '服务暂时不可用，请稍后重试'
      };
    }
  }

  /**
   * AI对话服务
   */
  async chat(message: string, history: ChatMessage[] = []): Promise<ChatResponse> {
    try {
      if (!this.apiKey) {
        return {
          success: false,
          error: '未设置API密钥，请在设置中配置'
        };
      }

      if (!message || message.trim().length === 0) {
        return {
          success: false,
          error: '请输入消息内容'
        };
      }

      // 构建对话上下文
      const context = this.buildChatContext(message, history);
      
      // 调用聊天API
      const response = await this.callChatAPI(context);

      return response;
    } catch (error) {
      console.error('AI对话失败:', error);
      toast.error('对话失败，请稍后重试');
      return {
        success: false,
        error: '对话服务暂时不可用'
      };
    }
  }

  /**
   * 批量生成社媒标题
   */
  async generateBatchTitles(productDescription: string, count: number = 10): Promise<string[]> {
    try {
      if (!this.apiKey) {
        toast.error('未设置API密钥，请在设置中配置');
        return [];
      }

      if (!productDescription || productDescription.trim().length === 0) {
        toast.error('请输入产品描述');
        return [];
      }

      const prompt = `请为以下产品生成${count}个吸引人的社交媒体标题，要求简洁有力，适合不同平台：\n\n${productDescription}\n\n请直接返回标题列表，每行一个标题：`;

      const response = await this.callChatAPI([
        { role: 'user', content: prompt }
      ]);

      if (response.success && response.message) {
        // 解析生成的标题
        const titles = response.message.content
          .split('\n')
          .filter(line => line.trim().length > 0)
          .map(line => line.replace(/^\d+\.\s*/, '').trim())
          .slice(0, count);

        toast.success(`成功生成${titles.length}个标题`);
        return titles;
      } else {
        toast.error(response.error || '标题生成失败');
        return [];
      }
    } catch (error) {
      console.error('批量生成标题失败:', error);
      toast.error('标题生成失败，请稍后重试');
      return [];
    }
  }

  /**
   * 构建增强的提示词
   */
  private buildEnhancedPrompt(request: GenerationRequest): string {
    const basePrompt = request.description;
    const imageCount = request.images.length;
    
    let enhancedPrompt = `${basePrompt}\n\n基于${imageCount}张参考图片生成`;
    
    // 根据风格添加修饰词
    if (request.style) {
      enhancedPrompt += `，风格：${request.style}`;
    }
    
    // 根据质量设置添加要求
    if (request.quality === 'hd') {
      enhancedPrompt += '，高清质量';
    }
    
    // 根据宽高比设置
    if (request.aspectRatio) {
      enhancedPrompt += `，宽高比：${request.aspectRatio}`;
    }
    
    enhancedPrompt += '，专业的电商产品摄影风格，高质量，细节丰富';
    
    return enhancedPrompt;
  }

  /**
   * 调用图像生成API（真实 API）
   */
  private async callImageGenerationAPI(prompt: string, request: GenerationRequest): Promise<GenerationResponse> {
    try {
      // 检查是否有 API 密钥
      if (!this.apiKey) {
        return {
          success: false,
          error: '未设置 API 密钥，请在设置中配置'
        };
      }

      // 从 localStorage 获取当前配置的供应商
      const savedConfigs = localStorage.getItem('api_configs');
      let provider = 'openai'; // 默认使用 OpenAI
      
      if (savedConfigs) {
        try {
          const configs = JSON.parse(savedConfigs);
          const imageGenConfig = configs.find((c: any) => 
            c.functionType === 'image-generation' && c.isActive
          );
          if (imageGenConfig) {
            provider = imageGenConfig.provider;
          }
        } catch (error) {
          console.error('解析 API 配置失败:', error);
        }
      }

      // 调用真实 API
      const response = await realAIService.generateImage({
        provider,
        apiKey: this.apiKey,
        prompt,
        model: request.model || undefined,
        size: request.aspectRatio === '16:9' ? '1792x1024' :
              request.aspectRatio === '9:16' ? '1024x1792' :
              request.aspectRatio === '4:3' ? '1365x1024' :
              request.aspectRatio === '3:4' ? '1024x1365' : '1024x1024',
        quality: request.quality === 'hd' ? 'hd' : 'standard',
        n: 1
      });

      if (response.success && response.images && response.images.length > 0) {
        return {
          success: true,
          imageUrl: response.images[0],
          metadata: {
            model: request.model || provider,
            prompt: response.revisedPrompt || prompt,
            parameters: {
              quality: request.quality || 'standard',
              aspectRatio: request.aspectRatio || '1:1',
              style: request.style
            },
            processingTime: 2000, // 实际应用中可以记录真实时间
            cost: 0.04
          }
        };
      } else {
        return {
          success: false,
          error: response.error || '图像生成失败'
        };
      }
    } catch (error) {
      console.error('图像生成API调用失败:', error);
      return {
        success: false,
        error: '图像生成服务失败'
      };
    }
  }

  /**
   * 调用聊天API（真实 API）
   */
  private async callChatAPI(messages: { role: string; content: string }[]): Promise<ChatResponse> {
    try {
      // 检查是否有 API 密钥
      if (!this.apiKey) {
        return {
          success: false,
          error: '未设置 API 密钥，请在设置中配置'
        };
      }

      // 从 localStorage 获取当前配置的供应商
      const savedConfigs = localStorage.getItem('api_configs');
      let provider = 'openai'; // 默认使用 OpenAI
      
      if (savedConfigs) {
        try {
          const configs = JSON.parse(savedConfigs);
          // 优先查找 prompt-management 配置，其次查找 title-generation
          let chatConfig = configs.find((c: any) => 
            c.functionType === 'prompt-management' && c.isActive
          );
          if (!chatConfig) {
            chatConfig = configs.find((c: any) => 
              c.functionType === 'title-generation' && c.isActive
            );
          }
          if (chatConfig) {
            provider = chatConfig.provider;
          }
        } catch (error) {
          console.error('解析 API 配置失败:', error);
        }
      }

      // 调用真实 API
      const chatRequest: ChatRequest = {
        provider,
        apiKey: this.apiKey,
        messages: messages.map(msg => ({
          role: msg.role as 'system' | 'user' | 'assistant',
          content: msg.content
        })),
        temperature: 0.7,
        maxTokens: 1000
      };

      const response = await realAIService.chat(chatRequest);

      if (response.success && response.message) {
        return {
          success: true,
          message: {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: response.message,
            timestamp: new Date().toISOString()
          },
          suggestions: [
            '还想了解其他相关信息吗？',
            '需要我为您生成一些创意文案吗？',
            '有什么其他问题可以帮您解答？'
          ]
        };
      } else {
        return {
          success: false,
          error: response.error || '对话服务失败'
        };
      }
    } catch (error) {
      console.error('聊天API调用失败:', error);
      return {
        success: false,
        error: '对话服务失败'
      };
    }
  }

  /**
   * 生成模拟回复
   */
  private generateMockResponse(userMessage: string): string {
    const responses = [
      '根据您的描述，我建议您可以尝试使用更生动的形容词来突出产品的特点。',
      '这个描述很有创意！您可以考虑加入一些情感元素来吸引更多用户。',
      '我理解您的需求。为了让内容更具吸引力，建议您加入一些具体的使用场景描述。',
      '很好的问题！对于电商产品描述，简洁明了是关键，同时要突出产品的核心卖点。',
      '基于您的内容，我建议可以加入一些用户评价或使用反馈来增加可信度。'
    ];
    
    // 根据用户消息内容选择相关的回复
    if (userMessage.includes('图片') || userMessage.includes('图像')) {
      return '关于图片处理，我建议您使用高质量的产品照片，确保光线充足、构图合理。如果您需要帮助，我可以为您提供一些专业的摄影建议。';
    }
    
    if (userMessage.includes('标题') || userMessage.includes('文案')) {
      return '标题创作要抓住眼球，建议使用数字、疑问句或情感词汇。一个好的标题应该简洁有力，同时包含关键词以便搜索优化。';
    }
    
    return responses[Math.floor(Math.random() * responses.length)];
  }

  /**
   * 构建对话上下文
   */
  private buildChatContext(message: string, history: ChatMessage[]): { role: string; content: string }[] {
    const context = [
      {
        role: 'system',
        content: '你是一个专业的电商内容创作助手，擅长帮助用户创建高质量的产品描述、标题和营销文案。你的回答要简洁、实用且具有创意。'
      }
    ];

    // 添加最近的对话历史（限制为最近10条）
    const recentHistory = history.slice(-10);
    recentHistory.forEach(msg => {
      context.push({
        role: msg.role,
        content: msg.content
      });
    });

    // 添加当前消息
    context.push({
      role: 'user',
      content: message
    });

    return context;
  }

  /**
   * 设置API密钥
   */
  setApiKey(provider: string, key: string): void {
    this.apiKey = key;
    // 这里可以保存到localStorage
  }

  /**
   * 获取当前API密钥
   */
  getApiKey(): string | null {
    return this.apiKey;
  }

  /**
   * 测试API连接
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.chat('测试连接', []);
      return response.success;
    } catch (error) {
      console.error('连接测试失败:', error);
      return false;
    }
  }
}

// 导出单例实例
export const enhancedAIService = EnhancedAIService.getInstance();

// 导出便捷函数
export const generateContentEnhanced = (request: GenerationRequest) => {
  return enhancedAIService.generateContent(request);
};

export const chatWithAI = (message: string, history?: ChatMessage[]) => {
  return enhancedAIService.chat(message, history || []);
};

export const generateBatchTitles = (description: string, count?: number) => {
  return enhancedAIService.generateBatchTitles(description, count);
};