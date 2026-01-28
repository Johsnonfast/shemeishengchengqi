import React, { createContext, useContext, ReactNode } from 'react';
import { authService, User } from '../services/authService';

// 认证状态
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
}

// 认证Context
const AuthContext = createContext<{
  state: AuthState;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  register: (userData: {
    username: string;
    email: string;
    password: string;
    role?: 'admin' | 'user';
  }) => Promise<boolean>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<boolean>;
  initAuth: () => Promise<boolean>;
  isAdmin: () => boolean;
  user: User | null;
} | null>(null);

// AuthProvider组件
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = React.useState<AuthState>({
    user: authService.getUser(),
    isAuthenticated: authService.isAuthenticated(),
    isLoading: true,
    isAdmin: authService.isAdmin(),
  });

  // 初始化认证状态
  React.useEffect(() => {
    const initAuth = async () => {
      try {
        const isValid = await authService.initAuth();
        setState({
          user: authService.getUser(),
          isAuthenticated: isValid,
          isLoading: false,
          isAdmin: authService.isAdmin(),
        });
      } catch (error) {
        console.error('认证初始化失败:', error);
        setState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          isAdmin: false,
        });
      }
    };

    initAuth();

    // 监听 storage 事件，当 localStorage 变化时更新状态
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'auth_token' || e.key === 'auth_user') {
        // 重新初始化认证状态
        initAuth();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // 登录
  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const result = await authService.login(username, password);
      if (result.success) {
        setState({
          user: authService.getUser(),
          isAuthenticated: true,
          isLoading: false,
          isAdmin: authService.isAdmin(),
        });
        return true;
      }
      return false;
    } catch (error) {
      console.error('登录失败:', error);
      return false;
    }
  };

  // 注册
  const register = async (userData: {
    username: string;
    email: string;
    password: string;
    role?: 'admin' | 'user';
  }): Promise<boolean> => {
    try {
      const result = await authService.register(userData);
      return result.success;
    } catch (error) {
      console.error('注册失败:', error);
      return false;
    }
  };

  // 登出
  const logout = async (): Promise<void> => {
    await authService.logout();
    setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      isAdmin: false,
    });
  };

  // 修改密码
  const changePassword = async (oldPassword: string, newPassword: string): Promise<boolean> => {
    try {
      const result = await authService.changePassword(oldPassword, newPassword);
      return result;
    } catch (error) {
      console.error('修改密码失败:', error);
      return false;
    }
  };

  // 初始化认证
  const initAuth = async (): Promise<boolean> => {
    try {
      const isValid = await authService.initAuth();
      setState({
        user: authService.getUser(),
        isAuthenticated: isValid,
        isLoading: false,
        isAdmin: authService.isAdmin(),
      });
      return isValid;
    } catch (error) {
      console.error('认证初始化失败:', error);
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isAdmin: false,
      });
      return false;
    }
  };

  // 检查是否为管理员
  const isAdmin = (): boolean => {
    return authService.isAdmin();
  };

  // 获取当前用户
  const user = authService.getUser();

  const value = {
    state,
    login,
    logout,
    register,
    changePassword,
    initAuth,
    isAdmin,
    user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// useAuth Hook
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// 便捷hooks
export function useIsAuthenticated(): boolean {
  return useAuth().state.isAuthenticated;
}

export function useIsAdmin(): boolean {
  return useAuth().isAdmin();
}

export function useCurrentUser(): User | null {
  return useAuth().user;
}