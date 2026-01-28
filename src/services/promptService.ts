export interface Prompt {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  userId?: string;
  isPublic: boolean;
  usageCount: number;
  likes: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  lastUsedAt?: string;
}

export interface CreatePromptRequest {
  title: string;
  content: string;
  category: string;
  tags?: string[];
  isPublic?: boolean;
}

export interface UpdatePromptRequest {
  title?: string;
  content?: string;
  category?: string;
  tags?: string[];
  isPublic?: boolean;
  isActive?: boolean;
}

export interface PromptFilters {
  category?: string;
  userId?: string;
  isPublic?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

class PromptService {
  private static instance: PromptService;

  private constructor() {}

  public static getInstance(): PromptService {
    if (!PromptService.instance) {
      PromptService.instance = new PromptService();
    }
    return PromptService.instance;
  }

  /**
   * 获取提示词列表
   */
  async getPrompts(filters?: PromptFilters): Promise<{ prompts: Prompt[]; total: number }> {
    try {
      const params = new URLSearchParams();
      if (filters?.category) params.append('category', filters.category);
      if (filters?.userId) params.append('userId', filters.userId);
      if (filters?.isPublic !== undefined) params.append('isPublic', filters.isPublic.toString());
      if (filters?.search) params.append('search', filters.search);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await fetch(`/api/prompts?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch prompts');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching prompts:', error);
      throw error;
    }
  }

  /**
   * 获取单个提示词
   */
  async getPromptById(id: string): Promise<Prompt> {
    try {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`/api/prompts/${id}`, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch prompt');
      }

      const result = await response.json();
      // 后端返回 { success: true, prompt: ... }
      return result.prompt || result;
    } catch (error) {
      console.error('Error fetching prompt:', error);
      throw error;
    }
  }

  /**
   * 创建提示词
   */
  async createPrompt(data: CreatePromptRequest): Promise<Prompt> {
    try {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`/api/prompts`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to create prompt');
      }

      const result = await response.json();
      // 后端返回 { success: true, prompt: ... }
      return result.prompt || result;
    } catch (error) {
      console.error('Error creating prompt:', error);
      throw error;
    }
  }

  /**
   * 更新提示词
   */
  async updatePrompt(id: string, data: UpdatePromptRequest): Promise<Prompt> {
    try {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`/api/prompts/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to update prompt');
      }

      const result = await response.json();
      // 后端返回 { success: true, prompt: ... }
      return result.prompt || result;
    } catch (error) {
      console.error('Error updating prompt:', error);
      throw error;
    }
  }

  /**
   * 删除提示词
   */
  async deletePrompt(id: string): Promise<void> {
    try {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`/api/prompts/${id}`, {
        method: 'DELETE',
        headers,
      });

      if (!response.ok) {
        throw new Error('Failed to delete prompt');
      }
    } catch (error) {
      console.error('Error deleting prompt:', error);
      throw error;
    }
  }

  /**
   * 使用提示词（增加使用次数）
   */
  async usePrompt(id: string): Promise<Prompt> {
    try {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`/api/prompts/${id}/use`, {
        method: 'POST',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to use prompt');
      }

      const result = await response.json();
      // 后端返回 { success: true, prompt: ... }
      return result.prompt || result;
    } catch (error) {
      console.error('Error using prompt:', error);
      throw error;
    }
  }

  /**
   * 点赞提示词
   */
  async likePrompt(id: string): Promise<Prompt> {
    try {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`/api/prompts/${id}/like`, {
        method: 'POST',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to like prompt');
      }

      const result = await response.json();
      // 后端返回 { success: true, prompt: ... }
      return result.prompt || result;
    } catch (error) {
      console.error('Error liking prompt:', error);
      throw error;
    }
  }

  /**
   * 获取热门提示词
   */
  async getPopularPrompts(limit: number = 10): Promise<Prompt[]> {
    try {
      const response = await fetch(`/api/prompts/popular?limit=${limit}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch popular prompts');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching popular prompts:', error);
      throw error;
    }
  }

  /**
   * 复制提示词到用户的库中
   */
  async copyPrompt(id: string): Promise<Prompt> {
    try {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`/api/prompts/${id}/copy`, {
        method: 'POST',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to copy prompt');
      }

      const result = await response.json();
      // 后端返回 { success: true, prompt: ... }
      return result.prompt || result;
    } catch (error) {
      console.error('Error copying prompt:', error);
      throw error;
    }
  }
}

export const promptService = PromptService.getInstance();
