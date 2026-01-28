import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  message?: string;
  fullScreen?: boolean;
  isDark?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'medium',
  message = '正在加载...',
  fullScreen = false,
  isDark = false
}) => {
  const sizeClasses = {
    small: 'w-6 h-6',
    medium: 'w-12 h-12',
    large: 'w-16 h-16'
  };

  const spinnerSize = {
    small: 'w-4 h-4 border-2',
    medium: 'w-8 h-8 border-3',
    large: 'w-12 h-12 border-4'
  };

  const containerClasses = fullScreen
    ? 'fixed inset-0 flex items-center justify-center'
    : 'flex items-center justify-center';

  return (
    <div className={containerClasses}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="text-center"
      >
        {/* Logo和加载动画 */}
        <div className="flex flex-col items-center space-y-4">
          {/* 带动画的Logo */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className={`relative ${sizeClasses[size[sizeClasses]]}`}
          >
            <div className={`absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full opacity-20 blur-lg`}></div>
            <div className={`relative bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center`}>
              <Sparkles className="text-white" size={size === 'small' ? 16 : size === 'medium' ? 24 : 32} />
            </div>
          </motion.div>

          {/* 加载文字 */}
          <div className="space-y-2">
            <motion.div
              className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg ${
                isDark ? 'bg-gray-800' : 'bg-white'
              } shadow-lg`}
            >
              {/* 旋转的圆环 */}
              <div className={`${spinnerSize[size as keyof typeof spinnerSize]} border-gray-200 border-t-indigo-500 rounded-full animate-spin`} />
              <span className={`font-medium ${
                isDark ? 'text-gray-200' : 'text-gray-700'
              } ${size === 'small' ? 'text-sm' : size === 'medium' ? 'text-base' : 'text-lg'}`}>
                {message}
              </span>
            </motion.div>

            {/* 加载进度点动画 */}
            <div className="flex justify-center space-x-1">
              {[0, 1, 2].map((index) => (
                <motion.div
                  key={index}
                  className={`w-2 h-2 rounded-full bg-indigo-500`}
                  initial={{ opacity: 0.3, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: index * 0.2
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// 页面切换时的骨架屏组件
export const PageSkeleton: React.FC<{ isDark?: boolean }> = ({ isDark = false }) => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* 导航栏骨架 */}
      <div className={`sticky top-0 z-50 ${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border-b`}>
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
            <div className="w-32 h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
            <div className="w-20 h-8 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* 主内容区骨架 */}
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="text-center mb-10">
          <div className="w-3/4 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg mx-auto mb-4 animate-pulse"></div>
          <div className="w-1/2 h-6 bg-gray-200 dark:bg-gray-700 rounded-lg mx-auto animate-pulse"></div>
        </div>

        {/* 内容网格骨架 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className={`rounded-2xl p-6 ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className="w-32 h-6 bg-gray-200 dark:bg-gray-700 rounded mb-6 animate-pulse"></div>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-8 mb-6">
              <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-4 animate-pulse"></div>
              <div className="w-48 h-4 bg-gray-200 dark:bg-gray-700 rounded mx-auto animate-pulse"></div>
            </div>
            <div className="space-y-4">
              <div className="w-full h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              <div className="w-full h-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            </div>
          </div>

          <div className={`rounded-2xl p-6 ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <div className="w-32 h-6 bg-gray-200 dark:bg-gray-700 rounded mb-6 animate-pulse"></div>
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg mb-6 animate-pulse"></div>
            <div className="space-y-3">
              <div className="w-full h-12 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="w-full h-16 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};