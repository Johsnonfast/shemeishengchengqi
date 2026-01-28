import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogIn, UserPlus } from 'lucide-react';
import { authService, User } from '../services/authService';
import { useAuth } from '../contexts/authContext';
import { toast } from 'sonner';

interface LocationState {
  from?: string;
  message?: string;
  adminMode?: boolean;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;
  const { login: authLogin, logout: authLogout } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user' as 'admin' | 'user',
    captcha: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [captchaCode, setCaptchaCode] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 绘制验证码
  const drawCaptcha = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // 设置背景色
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 生成随机验证码
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      const char = chars[Math.floor(Math.random() * chars.length)];
      code += char;
      // 绘制字符
      ctx.font = 'bold 24px Arial';
      ctx.fillStyle = `rgb(${Math.random() * 100}, ${Math.random() * 100}, ${Math.random() * 100 + 100})`;
      ctx.save();
      ctx.translate(20 + i * 30, 35);
      ctx.rotate((Math.random() - 0.5) * 0.4);
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }

    // 添加干扰线
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `rgba(${Math.random() * 200}, ${Math.random() * 200}, ${Math.random() * 200}, 0.3)`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * 140, Math.random() * 50);
      ctx.lineTo(Math.random() * 140, Math.random() * 50);
      ctx.stroke();
    }

    // 保存验证码
    setCaptchaCode(code);
  };

  useEffect(() => {
    // 如果已经登录，跳转到首页或之前的页面
    if (authService.isAuthenticated()) {
      const redirectTo = state?.from || '/';
      navigate(redirectTo, { replace: true });
      return;
    }

    // 管理员模式：自动填充admin用户名
    if (state?.adminMode) {
      setFormData(prev => ({ ...prev, username: 'admin' }));
      toast.info('管理员模式已启用，请输入密码登录');
    }

    // 显示提示信息
    if (state?.message) {
      toast.info(state.message);
    }

    // 初始化验证码
    drawCaptcha();
  }, [navigate, state]);

  // 切换登录/注册模式
  const toggleMode = () => {
    setIsLogin(!isLogin);
    setErrors({});
    setFormData({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'user',
      captcha: ''
    });
    // 切换模式时刷新验证码
    drawCaptcha();
  };

  const validateForm = (): boolean => {
    console.log('[LoginPage] 开始表单验证');
    const newErrors: Record<string, string> = {};

    // 用户名验证
    if (!formData.username.trim()) {
      newErrors.username = '用户名不能为空';
    } else if (formData.username.length < 3 || formData.username.length > 20) {
      newErrors.username = '用户名长度必须在3-20个字符之间';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = '用户名只能包含字母、数字和下划线';
    }

    // 邮箱验证（注册时）
    if (!isLogin) {
      if (!formData.email.trim()) {
        newErrors.email = '邮箱不能为空';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = '邮箱格式不正确';
      }
    }

    // 密码验证
    if (!formData.password) {
      newErrors.password = '密码不能为空';
    } else if (formData.password.length < 8) {
      newErrors.password = '密码长度至少8位';
    } else if (!isLogin && !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])/.test(formData.password)) {
      newErrors.password = '密码必须包含大小写字母、数字和特殊字符';
    }

    // 确认密码验证（注册时）
    if (!isLogin && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = '两次输入的密码不一致';
    }

    // 验证码验证
    console.log('[LoginPage] 验证码验证 - 输入:', formData.captcha, '期望:', captchaCode, '不区分大小写:', formData.captcha.toUpperCase(), captchaCode);
    if (!formData.captcha.trim()) {
      newErrors.captcha = '验证码不能为空';
    } else if (formData.captcha.toUpperCase() !== captchaCode) {
      newErrors.captcha = '验证码错误';
      console.log('[LoginPage] 验证码不匹配');
    }

    setErrors(newErrors);
    console.log('[LoginPage] 表单验证结果:', Object.keys(newErrors).length === 0 ? '通过' : '失败', '错误:', newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('[LoginPage] 表单提交，isLogin:', isLogin, 'formData:', formData);
    
    if (!validateForm()) {
      console.log('[LoginPage] 表单验证失败');
      return;
    }

    console.log('[LoginPage] 表单验证通过，开始登录/注册');
    setIsLoading(true);

    try {
      if (isLogin) {
        console.log('[LoginPage] 尝试登录，用户名:', formData.username);
        const success = await authLogin(formData.username, formData.password);
        console.log('[LoginPage] 登录结果:', success);
        if (success) {
          // 登录成功后跳转到首页
          const redirectTo = state?.from || '/';
          console.log('[LoginPage] 登录成功，跳转到:', redirectTo);
          navigate(redirectTo, { replace: true });
        } else {
          console.log('[LoginPage] 登录失败');
        }
      } else {
        console.log('[LoginPage] 尝试注册');
        const result = await authService.register({
          username: formData.username,
          email: formData.email,
          password: formData.password,
        });
        console.log('[LoginPage] 注册结果:', result);
        if (result.success) {
          // 注册成功后自动登录并跳转到首页
          const success = await authLogin(formData.username, formData.password);
          if (success) {
            navigate('/', { replace: true });
            toast.success('注册成功！欢迎加入');
          }
        }
      }
    } catch (error) {
      console.error('[LoginPage] 登录/注册异常:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // 清除该字段的错误信息
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-indigo-600">
            <LogIn className="h-6 w-6 text-white" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {isLogin ? '登录到您的账户' : '创建新账户'}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {isLogin ? '还没有账户？' : '已有账户？'}{' '}
            <button
              type="button"
              onClick={toggleMode}
              className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors"
            >
              {isLogin ? '立即注册' : '立即登录'}
            </button>
          </p>

          {/* 管理员快速入口 */}
          {isLogin && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setFormData(prev => ({ ...prev, username: 'admin' }));
                  toast.info('已填充管理员账户名，请输入密码');
                }}
                className="text-sm text-gray-500 hover:text-indigo-600 transition-colors"
              >
                🔑 管理员快速入口
              </button>
            </div>
          )}
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* 用户名 */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                用户名
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={formData.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
                className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                  errors.username ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="请输入用户名"
              />
              {errors.username && (
                <p className="mt-1 text-sm text-red-600">{errors.username}</p>
              )}
            </div>

            {/* 邮箱（仅注册时显示） */}
            {!isLogin && (
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  邮箱
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="请输入邮箱"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
              </div>
            )}

            {/* 密码 */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                密码
              </label>
              <div className="mt-1 relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className={`block w-full px-3 py-2 pr-10 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                    errors.password ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={isLogin ? '请输入密码' : '请输入8位以上密码'}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>

            {/* 确认密码（仅注册时显示） */}
            {!isLogin && (
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                  确认密码
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                    errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="请再次输入密码"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
                )}
              </div>
            )}

            {/* 验证码 */}
            <div>
              <label htmlFor="captcha" className="block text-sm font-medium text-gray-700">
                验证码
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="captcha"
                  name="captcha"
                  type="text"
                  required
                  value={formData.captcha}
                  onChange={(e) => handleInputChange('captcha', e.target.value)}
                  className={`flex-1 px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                    errors.captcha ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="请输入验证码"
                />
                <canvas
                  ref={canvasRef}
                  width="140"
                  height="50"
                  className="rounded-md cursor-pointer"
                  onClick={drawCaptcha}
                  title="点击刷新验证码"
                />
              </div>
              {errors.captcha && (
                <p className="mt-1 text-sm text-red-600">{errors.captcha}</p>
              )}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {isLogin ? '登录中...' : '注册中...'}
                </div>
              ) : (
                <div className="flex items-center">
                  {isLogin ? (
                    <>
                      <LogIn className="h-4 w-4 mr-2" />
                      登录
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      注册
                    </>
                  )}
                </div>
              )}
            </button>
          </div>
        </form>

        {/* 密码要求提示（注册时显示） */}
        {!isLogin && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm font-medium text-blue-800 mb-2">密码要求：</p>
            <ul className="text-xs text-blue-600 space-y-1">
              <li>• 至少8个字符</li>
              <li>• 包含至少一个大写字母</li>
              <li>• 包含至少一个小写字母</li>
              <li>• 包含至少一个数字</li>
              <li>• 包含至少一个特殊字符</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}