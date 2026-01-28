import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Image as ImageIcon, Zap, Info } from 'lucide-react';
import { toast } from 'sonner';
import { 
  compressImage, 
  compressImages, 
  validateImageFile, 
  formatFileSize,
  type ProcessedImageResult,
  type ImageProcessingOptions
} from '../utils/imageUtils';

interface EnhancedImageUploaderProps {
  onImagesChange: (images: string[]) => void;
  maxImages?: number;
  maxSize?: number; // MB
  acceptedFormats?: string[];
  enableCompression?: boolean;
  compressionOptions?: ImageProcessingOptions;
  className?: string;
  isDark?: boolean;
}

export const EnhancedImageUploader: React.FC<EnhancedImageUploaderProps> = ({
  onImagesChange,
  maxImages = 10,
  maxSize = 10,
  acceptedFormats = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  enableCompression = true,
  compressionOptions = {
    maxWidth: 1920,
    maxHeight: 1080,
    quality: 0.8,
    format: 'jpeg'
  },
  className = '',
  isDark = false
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [processingStats, setProcessingStats] = useState<{
    totalSize: number;
    compressedSize: number;
    savedSize: number;
  } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  // 处理文件验证
  const validateFiles = (files: File[]): { validFiles: File[]; errors: string[] } => {
    const validFiles: File[] = [];
    const errors: string[] = [];

    // 检查数量限制
    if (uploadedImages.length + files.length > maxImages) {
      errors.push(`最多只能上传 ${maxImages} 张图片`);
      return { validFiles, errors };
    }

    // 检查每个文件
    files.forEach(file => {
      const validation = validateImageFile(file);
      
      if (!validation.isValid) {
        errors.push(`${file.name}: ${validation.error}`);
      } else {
        validFiles.push(file);
      }
    });

    return { validFiles, errors };
  };

  // 处理文件上传
  const processFiles = useCallback(async (files: File[]) => {
    const { validFiles, errors } = validateFiles(files);

    // 显示错误信息
    if (errors.length > 0) {
      errors.forEach(error => toast.error(error));
    }

    if (validFiles.length === 0) {
      return;
    }

    setIsProcessing(true);
    
    try {
      let results: ProcessedImageResult[] = [];

      if (enableCompression) {
        // 压缩图片
        results = await compressImages(validFiles, compressionOptions);
        
        // 计算压缩统计
        const totalSize = validFiles.reduce((sum, file) => sum + file.size, 0);
        const compressedSize = results.reduce((sum, result) => sum + result.compressedSize, 0);
        const savedSize = totalSize - compressedSize;
        
        setProcessingStats({
          totalSize,
          compressedSize,
          savedSize
        });
      } else {
        // 不压缩，直接创建预览
        results = await Promise.all(
          validFiles.map(async (file) => ({
            blob: file,
            dataUrl: URL.createObjectURL(file),
            originalSize: file.size,
            compressedSize: file.size,
            compressionRatio: 0,
            dimensions: await new Promise<{ width: number; height: number }>((resolve, reject) => {
              const img = new Image();
              img.onload = () => resolve({ width: img.width, height: img.height });
              img.onerror = reject;
              img.src = URL.createObjectURL(file);
            })
          }))
        );
      }

      // 添加到上传列表
      const newImages = results.map(result => result.dataUrl);
      const updatedImages = [...uploadedImages, ...newImages];
      
      setUploadedImages(updatedImages);
      onImagesChange(updatedImages);

      // 显示成功信息
      if (enableCompression && processingStats?.savedSize) {
        const savedSizeFormatted = formatFileSize(processingStats.savedSize);
        toast.success(`成功上传 ${results.length} 张图片，节省 ${savedSizeFormatted} 存储空间`);
      } else {
        toast.success(`成功上传 ${results.length} 张图片`);
      }

    } catch (error) {
      console.error('图片处理失败:', error);
      toast.error('图片处理失败，请重试');
    } finally {
      setIsProcessing(false);
    }
  }, [uploadedImages, enableCompression, compressionOptions, onImagesChange, maxImages]);

  // 拖拽处理
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    dragCounter.current = 0;
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files).filter(file => 
      acceptedFormats.includes(file.type)
    );
    
    if (files.length > 0) {
      processFiles(files);
    }
  }, [acceptedFormats, processFiles]);

  // 文件选择处理
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFiles(Array.from(files));
    }
    // 清空input值，允许重复选择同一文件
    e.target.value = '';
  }, [processFiles]);

  // 移除图片
  const removeImage = useCallback((index: number) => {
    const newImages = uploadedImages.filter((_, i) => i !== index);
    setUploadedImages(newImages);
    onImagesChange(newImages);
  }, [uploadedImages, onImagesChange]);

  // 触发文件选择
  const triggerFileInput = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* 上传区域 */}
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
            : isDark 
              ? 'border-gray-700 hover:border-indigo-500 bg-gray-800/50' 
              : 'border-gray-300 hover:border-indigo-500 bg-gray-50'
        } ${isProcessing ? 'pointer-events-none opacity-60' : ''}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={triggerFileInput}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedFormats.join(',')}
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />

        <AnimatePresence mode="wait">
          {isProcessing ? (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin mx-auto" />
              <p className="text-lg font-medium">正在处理图片...</p>
              {enableCompression && (
                <p className="text-sm text-gray-500">
                  正在压缩优化，请稍候
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center ${
                isDark ? 'bg-gray-700' : 'bg-gray-100'
              }`}>
                {isDragging ? (
                  <Upload className="text-indigo-500" size={32} />
                ) : (
                  <ImageIcon className="text-indigo-500" size={32} />
                )}
              </div>
              
              <div>
                <p className="text-lg font-medium mb-2">
                  {isDragging ? '松开鼠标上传图片' : '拖拽图片到此处或点击上传'}
                </p>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  支持 JPG、PNG、WebP、GIF 格式，单张最大 {maxSize}MB，最多 {maxImages} 张
                </p>
              </div>

              {enableCompression && (
                <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
                  isDark ? 'bg-gray-700' : 'bg-gray-100'
                }`}>
                  <Zap className="text-indigo-500" size={16} />
                  <span>自动压缩优化</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 压缩统计信息 */}
      {processingStats && enableCompression && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className={`p-3 rounded-lg ${
            isDark ? 'bg-gray-800' : 'bg-green-50 border border-green-200'
          }`}
        >
          <div className="flex items-start space-x-3">
            <Info className="text-green-500 mt-0.5" size={16} />
            <div className="text-sm">
              <p className="font-medium text-green-600 dark:text-green-400">
                图片已优化
              </p>
              <p className={isDark ? 'text-gray-300' : 'text-gray-600'}>
                原始大小: {formatFileSize(processingStats.totalSize)} → 
                压缩后: {formatFileSize(processingStats.compressedSize)} 
                {processingStats.savedSize > 0 && (
                  <> (节省 {formatFileSize(processingStats.savedSize)})</>
                )}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* 已上传图片预览 */}
      {uploadedImages.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">
              已上传 {uploadedImages.length}/{maxImages} 张图片
            </p>
            {uploadedImages.length > 0 && (
              <button
                onClick={() => {
                  setUploadedImages([]);
                  onImagesChange([]);
                  setProcessingStats(null);
                }}
                className="text-sm text-red-500 hover:text-red-600 transition-colors"
              >
                清空全部
              </button>
            )}
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {uploadedImages.map((image, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="relative group"
              >
                <img
                  src={image}
                  alt={`上传的图片 ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg"
                />
                
                {/* 删除按钮 */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => removeImage(index)}
                  className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={12} />
                </motion.button>
              </motion.div>
            ))}
            
            {/* 添加更多图片按钮 */}
            {uploadedImages.length < maxImages && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={triggerFileInput}
                className={`aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center transition-colors ${
                  isDark 
                    ? 'border-gray-700 hover:border-indigo-500 bg-gray-800/50' 
                    : 'border-gray-300 hover:border-indigo-500 bg-gray-50'
                }`}
              >
                <Plus size={20} className="text-gray-400 mb-1" />
                <span className="text-xs text-gray-500">添加更多</span>
              </motion.button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Plus icon component
const Plus = ({ size, className }: { size: number; className?: string }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className={className}
  >
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);