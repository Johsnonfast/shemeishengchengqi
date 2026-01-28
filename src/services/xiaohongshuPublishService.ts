/**
 * 小红书发布服务
 * 支持图片下载、文案格式化和一键跳转发布
 */

import { toast } from 'sonner';

// 小红书内容类型
export interface XiaohongshuContent {
  images: string[];           // 图片URL列表
  title: string;              // 标题
  content: string;            // 正文内容
  tags: string[];             // 标签
  products?: string[];        // 产品信息
}

// 小红书发布配置
export interface XiaohongshuPublishConfig {
  content: XiaohongshuContent;
  autoFormat?: boolean;       // 是否自动格式化
  addHashtags?: boolean;      // 是否自动添加标签
}

/**
 * 小红书发布服务类
 */
class XiaohongshuPublishService {
  /**
   * 格式化小红书标题
   * 小红书标题建议：吸引人、包含关键词、使用emoji
   */
  private formatTitle(title: string): string {
    if (!title || title.length === 0) return '✨ 精彩分享';
    
    // 标题长度限制（小红书通常限制在50字以内）
    const maxLength = 50;
    let formatted = title.trim();
    
    // 添加吸引人的emoji前缀
    const emojis = ['✨', '💫', '🔥', '💎', '🌟', '💖', '🎯', '🎁', '🌈', '⭐'];
    if (!formatted.match(/^[✨💫🔥💎🌟💖🎯🎁🌈⭐]/)) {
      const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
      formatted = `${randomEmoji} ${formatted}`;
    }
    
    // 截断超长标题
    if (formatted.length > maxLength) {
      formatted = formatted.substring(0, maxLength - 1) + '…';
    }
    
    return formatted;
  }

  /**
   * 格式化小红书正文
   * 小红书正文建议：分段清晰、使用emoji、便于阅读
   */
  private formatContent(content: string): string {
    if (!content || content.length === 0) return '';
    
    let formatted = content.trim();
    
    // 将长段落分段（每段不超过300字）
    const paragraphs = formatted.split(/\n/);
    const formattedParagraphs: string[] = [];
    
    paragraphs.forEach(paragraph => {
      if (paragraph.length > 300) {
        // 拆分长段落
        let currentSegment = '';
        for (let i = 0; i < paragraph.length; i++) {
          currentSegment += paragraph[i];
          if (currentSegment.length >= 300 && (paragraph[i] === '。' || paragraph[i] === '！' || paragraph[i] === '？')) {
            formattedParagraphs.push(currentSegment);
            currentSegment = '';
          }
        }
        if (currentSegment) {
          formattedParagraphs.push(currentSegment);
        }
      } else {
        formattedParagraphs.push(paragraph);
      }
    });
    
    // 添加emoji增强可读性
    const enhancedParagraphs = formattedParagraphs.map((p, index) => {
      if (index === 0 && !p.startsWith('✨') && !p.startsWith('💫')) {
        return `✨ ${p}`;
      }
      return p;
    });
    
    return enhancedParagraphs.join('\n\n');
  }

  /**
   * 格式化标签
   * 小红书标签格式：#标签名
   */
  private formatTags(tags: string[]): string {
    if (!tags || tags.length === 0) return '';
    
    return tags
      .map(tag => {
        let formatted = tag.trim();
        // 移除已存在的#符号
        if (formatted.startsWith('#')) {
          formatted = formatted.substring(1);
        }
        return `#${formatted}`;
      })
      .join(' ');
  }

  /**
   * 生成完整的小红书发布文案
   */
  generateFullContent(config: XiaohongshuPublishConfig): string {
    const { content, autoFormat = true, addHashtags = true } = config;
    
    const title = autoFormat ? this.formatTitle(content.title) : content.title;
    const body = autoFormat ? this.formatContent(content.content) : content.content;
    const tags = addHashtags && content.tags.length > 0 
      ? `\n\n${this.formatTags(content.tags)}` 
      : '';
    
    // 组合完整文案
    const fullContent = `${title}\n\n${body}${tags}`;
    
    return fullContent;
  }

  /**
   * 下载单张图片
   */
  async downloadImage(imageUrl: string, filename: string): Promise<void> {
    try {
      const response = await fetch(imageUrl);
      if (!response.ok) {
        throw new Error('图片下载失败');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success(`图片 ${filename} 下载成功`);
    } catch (error) {
      console.error('下载图片失败:', error);
      toast.error('图片下载失败');
      throw error;
    }
  }

  /**
   * 批量下载图片
   */
  async downloadImages(images: string[], prefix: string = 'xiaohongshu'): Promise<void> {
    try {
      toast.info(`开始下载 ${images.length} 张图片...`);
      
      for (let i = 0; i < images.length; i++) {
        const extension = this.getImageExtension(images[i]);
        const filename = `${prefix}_${i + 1}.${extension}`;
        await this.downloadImage(images[i], filename);
        
        // 添加延迟避免浏览器阻止连续下载
        if (i < images.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      toast.success('所有图片下载完成');
    } catch (error) {
      console.error('批量下载图片失败:', error);
      toast.error('部分图片下载失败');
      throw error;
    }
  }

  /**
   * 获取图片扩展名
   */
  private getImageExtension(url: string): string {
    const match = url.match(/\.([^.?]+)(?:\?|$)/);
    return match ? match[1] : 'jpg';
  }

  /**
   * 复制文案到剪贴板
   */
  async copyContent(content: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(content);
      toast.success('文案已复制到剪贴板');
      return true;
    } catch (error) {
      console.error('复制文案失败:', error);
      toast.error('文案复制失败');
      return false;
    }
  }

  /**
   * 生成小红书发布页面URL
   * 由于小红书没有公开的发布API，这里提供跳转到小红书发布页面的功能
   */
  generatePublishUrl(): string {
    return 'https://creator.xiaohongshu.com/publish/publish';
  }

  /**
   * 跳转到小红书发布页面
   */
  jumpToPublishPage(): void {
    const url = this.generatePublishUrl();
    window.open(url, '_blank');
    toast.info('已打开小红书发布页面，请粘贴图片和文案');
  }

  /**
   * 一键发布流程
   * 1. 下载所有图片
   * 2. 复制文案到剪贴板
   * 3. 打开小红书发布页面
   */
  async oneClickPublish(config: XiaohongshuPublishConfig): Promise<void> {
    try {
      const { content } = config;
      
      // 生成格式化文案
      const fullContent = this.generateFullContent(config);
      
      // 步骤1: 下载图片
      if (content.images && content.images.length > 0) {
        toast.loading('正在下载图片...', { id: 'download' });
        await this.downloadImages(content.images, 'xiaohongshu');
        toast.dismiss('download');
      }
      
      // 步骤2: 复制文案
      toast.loading('正在复制文案...', { id: 'copy' });
      await this.copyContent(fullContent);
      toast.dismiss('copy');
      
      // 步骤3: 跳转到小红书发布页面
      setTimeout(() => {
        this.jumpToPublishPage();
        toast.success('准备完成！请在小红书页面粘贴图片和文案');
      }, 1000);
      
    } catch (error) {
      console.error('一键发布失败:', error);
      toast.error('一键发布失败，请重试');
      throw error;
    }
  }

  /**
   * 预览发布内容
   */
  previewContent(config: XiaohongshuPublishConfig): {
    formattedTitle: string;
    formattedContent: string;
    formattedTags: string;
    fullContent: string;
  } {
    const { content } = config;
    
    return {
      formattedTitle: this.formatTitle(content.title),
      formattedContent: this.formatContent(content.content),
      formattedTags: this.formatTags(content.tags),
      fullContent: this.generateFullContent(config)
    };
  }

  /**
   * 验证内容是否可以发布
   */
  validateContent(content: XiaohongshuContent): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // 必填字段验证
    if (!content.images || content.images.length === 0) {
      errors.push('请至少上传一张图片');
    }
    
    if (!content.title || content.title.trim().length === 0) {
      errors.push('请输入标题');
    }
    
    // 可选字段验证
    if (!content.content || content.content.trim().length === 0) {
      warnings.push('建议添加正文内容以获得更好的互动');
    }
    
    if (content.tags && content.tags.length === 0) {
      warnings.push('建议添加标签以增加曝光度');
    }
    
    // 长度验证
    if (content.title && content.title.length > 100) {
      warnings.push('标题过长，建议控制在50字以内');
    }
    
    if (content.content && content.content.length > 1000) {
      warnings.push('正文过长，建议控制在1000字以内');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}

// 导出单例
export const xiaohongshuPublishService = new XiaohongshuPublishService();

// 导出便捷函数
export const generateXiaohongshuContent = (config: XiaohongshuPublishConfig) => 
  xiaohongshuPublishService.generateFullContent(config);

export const downloadXiaohongshuImages = (images: string[], prefix?: string) => 
  xiaohongshuPublishService.downloadImages(images, prefix);

export const copyXiaohongshuContent = (content: string) => 
  xiaohongshuPublishService.copyContent(content);

export const oneClickPublishToXiaohongshu = (config: XiaohongshuPublishConfig) => 
  xiaohongshuPublishService.oneClickPublish(config);

export const previewXiaohongshuContent = (config: XiaohongshuPublishConfig) => 
  xiaohongshuPublishService.previewContent(config);
