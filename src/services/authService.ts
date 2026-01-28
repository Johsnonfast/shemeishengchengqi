import { toast } from 'sonner';

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export interface LoginResponse {
  success: boolean;
  user?: User;
  token?: string;
  expiresAt?: string;
  error?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  error?: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  message?: string;
  error?: string;
}

class AuthService {
  private static instance: AuthService;
  private token: string | null = null;
  private user: User | null = null;

  private constructor() {
    // 初始化时从localStorage读取token
    this.token = localStorage.getItem('auth_token');
    this.user = this.getUserFromStorage();
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private getUserFromStorage(): User | null {
    const userStr = localStorage.getItem('auth_user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        localStorage.removeItem('auth_user');
      }
    }
    return null;
  }

  private saveToStorage(user: User, token: string) {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    this.token = token;
    this.user = user;
  }

  private clearStorage() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    this.token = null;
    this.user = null;
  }

  /**
   * 用户注册
   */
  async register(userData: {
    username: string;
    email: string;
    password: string;
    role?: 'admin' | 'user';
  }): Promise<AuthResponse> {
    try {
      // 直接调用真实的后端API
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('注册成功！请登录');
        return { success: true, user: data.user };
      } else {
        toast.error(data.error || '注册失败');
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('注册失败:', error);
      toast.error('注册失败，请稍后重试');
      return { success: false, error: '注册失败，请稍后重试' };
    }
  }

  /**
   * 用户登录
   */
  async login(username: string, password: string): Promise<LoginResponse> {
    try {
      // 直接调用真实的后端API
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success && data.user && data.token) {
        this.saveToStorage(data.user, data.token);
        toast.success(`欢迎回来，${data.user.username}！`);
        return {
          success: true,
          user: data.user,
          token: data.token,
          expiresAt: data.expiresAt,
        };
      } else {
        toast.error(data.error || '用户名或密码错误');
        return { success: false, error: data.error || '用户名或密码错误' };
      }
    } catch (error) {
      console.error('登录失败:', error);
      toast.error('登录失败，请稍后重试');
      return { success: false, error: '登录失败，请稍后重试' };
    }
  }

  /**
   * 用户登出
   */
  async logout(): Promise<boolean> {
    try {
      if (this.token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token}`,
          },
        });
      }
    } catch (error) {
      console.error('登出请求失败:', error);
    } finally {
      this.clearStorage();
      toast.success('已安全登出');
      return true;
    }
  }

  /**
   * 验证当前token
   */
  async verifyToken(): Promise<AuthResponse> {
    if (!this.token) {
      return { success: false, error: '未登录' };
    }

    try {
      const response = await fetch('/api/auth/verify', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.token}`,
        },
      });

      const data = await response.json();

      if (data.success && data.user) {
        this.user = data.user;
        this.saveToStorage(data.user, this.token);
        return { success: true, user: data.user };
      } else {
        this.clearStorage();
        return { success: false, error: data.error || '登录已过期' };
      }
    } catch (error) {
      console.error('Token验证失败:', error);
      this.clearStorage();
      return { success: false, error: '验证失败，请重新登录' };
    }
  }

  /**
   * 修改密码
   */
  async changePassword(oldPassword: string, newPassword: string): Promise<ChangePasswordResponse> {
    if (!this.token) {
      return { success: false, error: '未登录' };
    }

    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`,
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('密码修改成功，请重新登录');
        await this.logout();
        return { success: true, message: data.message };
      } else {
        toast.error(data.error || '密码修改失败');
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('修改密码失败:', error);
      toast.error('修改密码失败，请稍后重试');
      return { success: false, error: '修改密码失败，请稍后重试' };
    }
  }

  /**
   * 获取当前用户
   */
  getUser(): User | null {
    return this.user;
  }

  /**
   * 获取当前用户
   */
  getCurrentUser(): User | null {
    return this.user;
  }

  /**
   * 获取当前token
   */
  getToken(): string | null {
    return this.token;
  }

  /**
   * 检查是否已登录
   */
  isAuthenticated(): boolean {
    return !!this.token && !!this.user;
  }

  /**
   * 检查是否为管理员
   */
  isAdmin(): boolean {
    return this.user?.role === 'admin';
  }

  /**
   * 获取授权头
   */
  getAuthHeader(): { Authorization?: string } {
    if (this.token) {
      return { Authorization: `Bearer ${this.token}` };
    }
    return {};
  }

  /**
   * 强制重新登录
   */
  forceRelogin() {
    this.clearStorage();
    toast.error('登录已过期，请重新登录');
  }

  /**
   * 初始化认证状态（页面加载时调用）
   */
  async initAuth(): Promise<boolean> {
    if (!this.token) {
      return false;
    }

    const result = await this.verifyToken();
    return result.success;
  }
}

export const authService = AuthService.getInstance();

// 导出类型
export type { AuthService };