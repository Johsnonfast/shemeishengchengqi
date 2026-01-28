/**
 * 图片处理工具类
 * 提供图片压缩、格式转换、尺寸调整等功能
 */

export interface ImageProcessingOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0.1 - 1.0
  format?: 'jpeg' | 'png' | 'webp';
  enableCompression?: boolean;
}

export interface ProcessedImageResult {
  blob: Blob;
  dataUrl: string;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
  dimensions: { width: number; height: number };
}

/**
 * 压缩图片
 */
export const compressImage = async (
  file: File,
  options: ImageProcessingOptions = {}
): Promise<ProcessedImageResult> => {
  const {
    maxWidth = 1920,
    maxHeight = 1080,
    quality = 0.8,
    format = 'jpeg',
    enableCompression = true
  } = options;

  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      try {
        // 计算新尺寸
        const { width: newWidth, height: newHeight } = calculateDimensions(
          img.width,
          img.height,
          maxWidth,
          maxHeight
        );

        canvas.width = newWidth;
        canvas.height = newHeight;

        // 绘制图片
        ctx?.drawImage(img, 0, 0, newWidth, newHeight);

        // 转换为指定格式
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('图片压缩失败'));
              return;
            }

            const dataUrl = canvas.toDataURL(`image/${format}`, quality);
            const originalSize = file.size;
            const compressedSize = blob.size;
            const compressionRatio = originalSize > 0 ? (1 - compressedSize / originalSize) * 100 : 0;

            resolve({
              blob,
              dataUrl,
              originalSize,
              compressedSize,
              compressionRatio,
              dimensions: { width: newWidth, height: newHeight }
            });
          },
          `image/${format}`,
          quality
        );
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => {
      reject(new Error('图片加载失败'));
    };

    // 创建图片URL
    img.src = URL.createObjectURL(file);
  });
};

/**
 * 计算图片新尺寸，保持宽高比
 */
const calculateDimensions = (
  originalWidth: number,
  originalHeight: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } => {
  let { width, height } = { width: originalWidth, height: originalHeight };

  // 如果图片尺寸在限制范围内，不需要调整
  if (width <= maxWidth && height <= maxHeight) {
    return { width, height };
  }

  // 计算缩放比例
  const widthRatio = maxWidth / width;
  const heightRatio = maxHeight / height;
  const ratio = Math.min(widthRatio, heightRatio);

  width = Math.round(width * ratio);
  height = Math.round(height * ratio);

  return { width, height };
};

/**
 * 批量压缩图片
 */
export const compressImages = async (
  files: File[],
  options: ImageProcessingOptions = {}
): Promise<ProcessedImageResult[]> => {
  const results: ProcessedImageResult[] = [];

  for (const file of files) {
    try {
      const result = await compressImage(file, options);
      results.push(result);
    } catch (error) {
      console.error(`压缩图片 ${file.name} 失败:`, error);
      // 继续处理其他图片
    }
  }

  return results;
};

/**
 * 验证图片文件
 */
export const validateImageFile = (file: File): { isValid: boolean; error?: string } => {
  // 检查文件类型
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: '不支持的图片格式，请上传 JPG、PNG、WebP 或 GIF 格式的图片'
    };
  }

  // 检查文件大小（10MB）
  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    return {
      isValid: false,
      error: '图片文件过大，请上传小于 10MB 的图片'
    };
  }

  return { isValid: true };
};

/**
 * 获取图片信息
 */
export const getImageInfo = (file: File): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      resolve({
        width: img.width,
        height: img.height
      });
    };
    
    img.onerror = () => {
      reject(new Error('无法读取图片尺寸'));
    };
    
    img.src = URL.createObjectURL(file);
  });
};

/**
 * 格式化文件大小
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * 生成图片预览URL
 */
export const createImagePreview = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = () => {
      resolve(reader.result as string);
    };
    
    reader.onerror = () => {
      reject(new Error('生成预览失败'));
    };
    
    reader.readAsDataURL(file);
  });
};