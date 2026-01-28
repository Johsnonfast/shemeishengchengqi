/**
 * 小红书发布组件
 * 提供预览、编辑和一键发布功能
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  X,
  Download,
  Copy,
  Upload,
  Eye,
  Edit3,
  Sparkles,
  CheckCircle,
  AlertTriangle,
  Info,
  Share2,
  RefreshCw,
  Image as ImageIcon,
  FileText,
  Hash,
  Layout
} from 'lucide-react';
import {
  XiaohongshuContent,
  XiaohongshuPublishConfig,
  xiaohongshuPublishService
} from '../services/xiaohongshuPublishService';

interface XiaohongshuPublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialContent: Partial<XiaohongshuContent>;
}

export const XiaohongshuPublishModal: React.FC<XiaohongshuPublishModalProps> = ({
  isOpen,
  onClose,
  initialContent
}) => {
  const [content, setContent] = useState<XiaohongshuContent>({
    images: initialContent.images || [],
    title: initialContent.title || '',
    content: initialContent.content || '',
    tags: initialContent.tags || [],
    products: initialContent.products || []
  });
  
  const [preview, setPreview] = useState<any>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'edit'>('preview');
  
  // 验证内容
  const validation = xiaohongshuPublishService.validateContent(content);
  
  // 更新内容时重新生成预览
  React.useEffect(() => {
    const config: XiaohongshuPublishConfig = {
      content,
      autoFormat: true,
      addHashtags: true
    };
    setPreview(xiaohongshuPublishService.previewContent(config));
  }, [content]);
  
  // 处理标题修改
  const handleTitleChange = (value: string) => {
    setContent(prev => ({ ...prev, title: value }));
  };
  
  // 处理内容修改
  const handleContentChange = (value: string) => {
    setContent(prev => ({ ...prev, content: value }));
  };
  
  // 处理标签修改
  const handleTagsChange = (value: string) => {
    const tags = value.split(/[,，\s]+/).filter(tag => tag.trim().length > 0);
    setContent(prev => ({ ...prev, tags }));
  };
  
  // 添加图片
  const handleAddImage = (imageUrl: string) => {
    setContent(prev => ({
      ...prev,
      images: [...prev.images, imageUrl]
    }));
  };
  
  // 移除图片
  const handleRemoveImage = (index: number) => {
    setContent(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };
  
  // 下载单张图片
  const handleDownloadImage = async (imageUrl: string, index: number) => {
    try {
      const extension = xiaohongshuPublishService['getImageExtension'](imageUrl);
      await xiaohongshuPublishService.downloadImage(
        imageUrl,
        `xiaohongshu_${index + 1}.${extension}`
      );
    } catch (error) {
      console.error('下载图片失败:', error);
    }
  };
  
  // 下载所有图片
  const handleDownloadAllImages = async () => {
    try {
      setIsDownloading(true);
      await xiaohongshuPublishService.downloadImages(content.images, 'xiaohongshu');
    } catch (error) {
      console.error('批量下载失败:', error);
    } finally {
      setIsDownloading(false);
    }
  };
  
  // 复制文案
  const handleCopyContent = async () => {
    if (preview) {
      await xiaohongshuPublishService.copyContent(preview.fullContent);
    }
  };
  
  // 一键发布
  const handleOneClickPublish = async () => {
    if (!validation.isValid) {
      toast.error('请完善必填内容');
      return;
    }
    
    try {
      setIsPublishing(true);
      
      const config: XiaohongshuPublishConfig = {
        content,
        autoFormat: true,
        addHashtags: true
      };
      
      await xiaohongshuPublishService.oneClickPublish(config);
      
      // 关闭弹窗
      setTimeout(() => {
        onClose();
      }, 2000);
      
    } catch (error) {
      console.error('发布失败:', error);
    } finally {
      setIsPublishing(false);
    }
  };
  
  if (!isOpen) return null;
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100]"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* 头部 */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-red-500 rounded-lg flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">发布到小红书</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">预览并编辑内容</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* 内容区域 */}
          <div className="flex h-[calc(90vh-180px)]">
            {/* 左侧：图片预览 */}
            <div className="w-1/2 border-r border-gray-200 dark:border-gray-700 p-6 overflow-y-auto">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <ImageIcon className="w-5 h-5 mr-2" />
                图片预览 ({content.images.length})
              </h4>
              
              {content.images.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                  <ImageIcon className="w-12 h-12 text-gray-400 mb-2" />
                  <p className="text-gray-500 dark:text-gray-400">暂无图片</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {content.images.map((image, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative group"
                    >
                      <img
                        src={image}
                        alt={`预览图 ${index + 1}`}
                        className="w-full aspect-square object-cover rounded-lg"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <button
                          onClick={() => handleRemoveImage(index)}
                          className="p-2 bg-red-500 text-white rounded-lg mr-2 hover:bg-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDownloadImage(image, index)}
                          className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
              
              {content.images.length > 0 && (
                <button
                  onClick={handleDownloadAllImages}
                  disabled={isDownloading}
                  className="mt-4 w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center"
                >
                  {isDownloading ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      下载中...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      下载所有图片
                    </>
                  )}
                </button>
              )}
            </div>
            
            {/* 右侧：文案预览和编辑 */}
            <div className="w-1/2 p-6 overflow-y-auto">
              {/* 标签切换 */}
              <div className="flex space-x-2 mb-4">
                <button
                  onClick={() => setActiveTab('preview')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    activeTab === 'preview'
                      ? 'bg-pink-100 dark:bg-pink-900 text-pink-700 dark:text-pink-300'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Eye className="w-4 h-4 inline mr-1" />
                  预览
                </button>
                <button
                  onClick={() => setActiveTab('edit')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    activeTab === 'edit'
                      ? 'bg-pink-100 dark:bg-pink-900 text-pink-700 dark:text-pink-300'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Edit3 className="w-4 h-4 inline mr-1" />
                  编辑
                </button>
              </div>
              
              {activeTab === 'preview' ? (
                /* 预览模式 */
                <div className="space-y-4">
                  {/* 验证信息 */}
                  {!validation.isValid && validation.errors.length > 0 && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                      <div className="flex items-start">
                        <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2 mt-0.5" />
                        <div>
                          <p className="font-medium text-red-800 dark:text-red-400">需要完善</p>
                          <ul className="mt-1 text-sm text-red-700 dark:text-red-300 list-disc list-inside">
                            {validation.errors.map((error, index) => (
                              <li key={index}>{error}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {validation.warnings.length > 0 && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                      <div className="flex items-start">
                        <Info className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mr-2 mt-0.5" />
                        <div>
                          <p className="font-medium text-yellow-800 dark:text-yellow-400">建议优化</p>
                          <ul className="mt-1 text-sm text-yellow-700 dark:text-yellow-300 list-disc list-inside">
                            {validation.warnings.map((warning, index) => (
                              <li key={index}>{warning}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* 标题预览 */}
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">标题</h5>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {preview?.formattedTitle || '暂无标题'}
                    </p>
                  </div>
                  
                  {/* 正文预览 */}
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">正文</h5>
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                      {preview?.formattedContent || '暂无内容'}
                    </p>
                  </div>
                  
                  {/* 标签预览 */}
                  {content.tags.length > 0 && (
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                        <Hash className="w-4 h-4 inline mr-1" />
                        标签
                      </h5>
                      <p className="text-gray-700 dark:text-gray-300">
                        {preview?.formattedTags || ''}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* 编辑模式 */
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      标题 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={content.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      placeholder="输入吸引人的标题..."
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    />
                    <p className="text-xs text-gray-500 mt-1">建议：控制在50字以内，使用emoji增加吸引力</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      正文
                    </label>
                    <textarea
                      value={content.content}
                      onChange={(e) => handleContentChange(e.target.value)}
                      placeholder="输入正文内容..."
                      rows={8}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none"
                    />
                    <p className="text-xs text-gray-500 mt-1">建议：分段清晰，便于阅读</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      标签
                    </label>
                    <input
                      type="text"
                      value={content.tags.join(', ')}
                      onChange={(e) => handleTagsChange(e.target.value)}
                      placeholder="输入标签，用逗号分隔..."
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    />
                    <p className="text-xs text-gray-500 mt-1">建议：添加5-10个相关标签</p>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* 底部操作按钮 */}
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <button
              onClick={handleCopyContent}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center"
            >
              <Copy className="w-4 h-4 mr-2" />
              复制文案
            </button>
            
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleOneClickPublish}
                disabled={isPublishing || !validation.isValid}
                className="px-6 py-2 bg-gradient-to-r from-pink-500 to-red-500 text-white rounded-lg hover:from-pink-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
              >
                {isPublishing ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    发布中...
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4 mr-2" />
                    一键发布
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// 导出触发按钮组件
export const XiaohongshuPublishButton: React.FC<{
  content: Partial<XiaohongshuContent>;
  size?: 'sm' | 'md' | 'lg';
}> = ({ content, size = 'md' }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };
  
  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`${sizeClasses[size]} bg-gradient-to-r from-pink-500 to-red-500 text-white rounded-lg hover:from-pink-600 hover:to-red-600 transition-colors flex items-center`}
      >
        <Sparkles className="w-4 h-4 mr-2" />
        发布到小红书
      </button>
      
      <XiaohongshuPublishModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        initialContent={content}
      />
    </>
  );
};
