import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { XiaohongshuPublishButton } from './XiaohongshuPublishModal';
import {
  Sparkles,
  Download,
  Copy,
  RefreshCw,
  TrendingUp,
  Hash,
  Smile,
  Clock,
  Target,
  CheckCircle,
  AlertCircle,
  Layers,
  Zap,
  FileDown,
  Share2
} from 'lucide-react';
import {
  batchGenerateSocialMediaTitles,
  exportToJSON,
  exportToCSV,
  calculateEngagementScore,
  BatchGenerateRequest,
  SocialMediaContent
} from '../services/socialMediaService';
import NavigationBar from './NavigationBar';

// 平台配置类型
interface PlatformConfig {
  id: string;
  name: string;
  color: string;
  icon: string;
  isActive: boolean;
}

// 风格配置类型
interface ToneConfig {
  id: string;
  label: string;
  icon: string;
  isActive: boolean;
}

export const BatchTitleGenerator: React.FC = () => {
  const [formData, setFormData] = useState({
    product: '',
    targetAudience: '',
    keyFeatures: [''],
    platforms: [] as string[],
    quantity: 3,
    tone: 'professional' as const
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<{ [platform: string]: SocialMediaContent[] }>({});
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // 动态加载的配置
  const [platforms, setPlatforms] = useState<PlatformConfig[]>([]);
  const [tones, setTones] = useState<ToneConfig[]>([]);
  const [loadingConfig, setLoadingConfig] = useState(true);

  // 加载标题文案配置
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/title-config');
        const data = await response.json();
        if (data.success) {
          setPlatforms(data.config.platforms);
          setTones(data.config.tones);
          
          // 如果有平台数据，默认选择第一个平台
          if (data.config.platforms.length > 0) {
            setSelectedPlatform(data.config.platforms[0].id);
          }
        }
      } catch (error) {
        console.error('加载配置失败:', error);
        toast.error('加载配置失败，使用默认配置');
        
        // 使用默认配置作为fallback
        setPlatforms([
          { id: 'douyin', name: '抖音', color: 'bg-pink-500', icon: '🎵', isActive: true },
          { id: 'xiaohongshu', name: '小红书', color: 'bg-red-500', icon: '📝', isActive: true },
          { id: 'weibo', name: '微博', color: 'bg-blue-500', icon: '📢', isActive: true }
        ]);
        setTones([
          { id: 'professional', label: '专业权威', icon: '👔', isActive: true },
          { id: 'casual', label: '轻松随意', icon: '😊', isActive: true },
          { id: 'humorous', label: '幽默风趣', icon: '😄', isActive: true }
        ]);
      } finally {
        setLoadingConfig(false);
      }
    };

    loadConfig();
  }, []);

  // 处理表单输入
  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // 处理特点数组
  const handleFeatureChange = (index: number, value: string) => {
    const newFeatures = [...formData.keyFeatures];
    newFeatures[index] = value;
    setFormData(prev => ({ ...prev, keyFeatures: newFeatures }));
  };

  const addFeature = () => {
    setFormData(prev => ({ 
      ...prev, 
      keyFeatures: [...prev.keyFeatures, ''] 
    }));
  };

  const removeFeature = (index: number) => {
    if (formData.keyFeatures.length > 1) {
      const newFeatures = formData.keyFeatures.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, keyFeatures: newFeatures }));
    }
  };

  // 处理平台选择
  const togglePlatform = (platform: string) => {
    setFormData(prev => ({
      ...prev,
      platforms: prev.platforms.includes(platform)
        ? prev.platforms.filter(p => p !== platform)
        : [...prev.platforms, platform]
    }));
  };

  // 生成内容
  const handleGenerate = async () => {
    // 验证表单
    if (!formData.product.trim()) {
      toast.error('请输入产品名称');
      return;
    }

    if (!formData.targetAudience.trim()) {
      toast.error('请输入目标用户群体');
      return;
    }

    const validFeatures = formData.keyFeatures.filter(f => f.trim());
    if (validFeatures.length === 0) {
      toast.error('请至少填写一个产品特点');
      return;
    }

    if (formData.platforms.length === 0) {
      toast.error('请至少选择一个平台');
      return;
    }

    setIsGenerating(true);
    
    try {
      const request: BatchGenerateRequest = {
        product: formData.product,
        targetAudience: formData.targetAudience,
        keyFeatures: validFeatures,
        platforms: formData.platforms as any,
        quantity: formData.quantity,
        tone: formData.tone
      };

      const results = await batchGenerateSocialMediaTitles(request);
      setGeneratedContent(results);
      
      // 显示第一个平台的结果
      if (formData.platforms.length > 0) {
        setSelectedPlatform(formData.platforms[0]);
      }

      const totalContent = Object.values(results).reduce((sum, contents) => sum + contents.length, 0);
      toast.success(`成功生成 ${totalContent} 条标题文案！`);
      
    } catch (error) {
      console.error('生成失败:', error);
      toast.error('生成失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  // 复制内容
  const copyContent = async (content: SocialMediaContent) => {
    const text = `${content.title}\n\n${content.content}\n\n${content.hashtags.join(' ')} ${content.emoji.join(' ')}`;
    
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(`${content.platform}-${content.title}`);
      toast.success('内容已复制到剪贴板');
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      toast.error('复制失败');
    }
  };

  // 导出功能
  const exportContent = (format: 'json' | 'csv') => {
    try {
      let content: string;
      let filename: string;
      
      if (format === 'json') {
        content = exportToJSON(generatedContent);
        filename = `social-media-content-${Date.now()}.json`;
      } else {
        content = exportToCSV(generatedContent);
        filename = `social-media-content-${Date.now()}.csv`;
      }

      const blob = new Blob([content], { 
        type: format === 'json' ? 'application/json' : 'text/csv' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      
      toast.success(`内容已导出为 ${format.toUpperCase()} 格式`);
    } catch (error) {
      toast.error('导出失败');
    }
  };

  return (
    <>
      {/* 导航栏 */}
      <NavigationBar currentPage="batch-title" />

      <div className="max-w-6xl mx-auto pt-20 pb-6 p-6 space-y-6">
        {/* 标题 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            批量标题文案生成器
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            一键生成多平台标题文案，提升传播效果
          </p>
        </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 左侧：输入表单 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          {/* 基础信息 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600" />
              基础信息
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">产品名称 *</label>
                <input
                  type="text"
                  value={formData.product}
                  onChange={(e) => handleInputChange('product', e.target.value)}
                  placeholder="例如：智能手表、护肤品、学习课程"
                  className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">目标用户群体 *</label>
                <input
                  type="text"
                  value={formData.targetAudience}
                  onChange={(e) => handleInputChange('targetAudience', e.target.value)}
                  placeholder="例如：大学生、职场新人、宝妈、健身爱好者"
                  className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* 产品特点 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              产品特点
            </h2>
            
            <div className="space-y-3">
              {formData.keyFeatures.map((feature, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={feature}
                    onChange={(e) => handleFeatureChange(index, e.target.value)}
                    placeholder="例如：防水防汗、续航持久、性价比高"
                    className="flex-1 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  {formData.keyFeatures.length > 1 && (
                    <button
                      onClick={() => removeFeature(index)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <AlertCircle className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={addFeature}
                className="w-full px-4 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:border-purple-500 hover:text-purple-600 transition-colors"
              >
                + 添加特点
              </button>
            </div>
          </div>

          {/* 平台选择 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Layers className="w-5 h-5 text-purple-600" />
              目标平台
            </h2>
            
            {loadingConfig ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                <p className="text-gray-500 mt-2">加载配置中...</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {platforms.map(platform => (
                  <button
                    key={platform.id}
                    onClick={() => togglePlatform(platform.id)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      formData.platforms.includes(platform.id)
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-2xl mb-1">{platform.icon}</div>
                    <div className="text-sm font-medium">{platform.name}</div>
                    <div className={`text-xs mt-1 ${formData.platforms.includes(platform.id) ? 'text-purple-600' : 'text-gray-500'}`}>
                      {formData.platforms.includes(platform.id) ? '✓ 已选择' : '点击选择'}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 风格设置 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Smile className="w-5 h-5 text-purple-600" />
              风格设置
            </h2>
            
            {loadingConfig ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                <p className="text-gray-500 mt-2">加载配置中...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">文案风格</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {tones.map(tone => (
                      <button
                        key={tone.id}
                        onClick={() => handleInputChange('tone', tone.id)}
                        className={`p-2 rounded-lg border transition-all ${
                          formData.tone === tone.id
                            ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300'
                            : 'border-gray-200 dark:border-gray-700'
                        }`}
                      >
                        <div className="text-lg">{tone.icon}</div>
                        <div className="text-xs font-medium">{tone.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    生成数量：{formData.quantity}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={formData.quantity}
                    onChange={(e) => handleInputChange('quantity', parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 生成按钮 */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                正在生成内容...
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" />
                生成标题文案
              </>
            )}
          </button>
        </motion.div>

        {/* 右侧：生成结果 */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          {Object.keys(generatedContent).length > 0 && (
            <>
              {/* 平台切换 */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <FileDown className="w-5 h-5 text-purple-600" />
                    标题文案结果
                  </h2>
                  <div className="flex gap-2">
                    <button
                      onClick={() => exportContent('json')}
                      className="px-3 py-1 text-sm bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/30 transition-colors"
                    >
                      导出JSON
                    </button>
                    <button
                      onClick={() => exportContent('csv')}
                      className="px-3 py-1 text-sm bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/30 transition-colors"
                    >
                      导出CSV
                    </button>
                  </div>
                </div>
                
                {/* 平台标签 */}
                <div className="flex gap-2 flex-wrap">
                  {Object.entries(generatedContent).map(([platform, contents]) => {
                    const config = platforms.find(p => p.id === platform);
                    if (!config) return null;
                    return (
                      <button
                        key={platform}
                        onClick={() => setSelectedPlatform(platform)}
                        className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                          selectedPlatform === platform
                            ? 'bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                        }`}
                      >
                        {config.icon} {config.name} ({contents.length})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 内容列表 */}
              <AnimatePresence mode="wait">
                {selectedPlatform && generatedContent[selectedPlatform] && (
                  <motion.div
                    key={selectedPlatform}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-4"
                  >
                    {generatedContent[selectedPlatform].map((content, index) => {
                      const engagementScore = calculateEngagementScore(content);
                      const isCopied = copiedId === `${content.platform}-${content.title}`;
                      
                      return (
                        <div
                          key={`${content.platform}-${index}`}
                          className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
                        >
                          {/* 吸引力评分 */}
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <TrendingUp className="w-4 h-4 text-green-600" />
                              <span className="text-sm font-medium">吸引力评分</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                engagementScore >= 80 ? 'bg-green-100 text-green-700' :
                                engagementScore >= 60 ? 'bg-yellow-100 text-yellow-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {engagementScore}/100
                              </span>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => copyContent(content)}
                                className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-all"
                              >
                                {isCopied ? (
                                  <CheckCircle className="w-4 h-4 text-green-600" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          {/* 标题 */}
                          <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                            {content.title}
                          </h3>

                          {/* 内容 */}
                          <p className="text-gray-600 dark:text-gray-400 mb-3">
                            {content.content}
                          </p>

                          {/* 标签和Emoji */}
                          <div className="flex flex-wrap gap-2 text-sm mb-4">
                            {content.hashtags.map((tag, tagIndex) => (
                              <span
                                key={tagIndex}
                                className="px-2 py-1 bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-md"
                              >
                                {tag}
                              </span>
                            ))}
                            {content.emoji.map((emoji, emojiIndex) => (
                              <span key={emojiIndex} className="text-lg">
                                {emoji}
                              </span>
                            ))}
                          </div>

                          {/* 小红书发布按钮 */}
                          <XiaohongshuPublishButton
                            content={{
                              images: [],
                              title: content.title,
                              content: content.content,
                              tags: content.hashtags
                            }}
                            size="sm"
                          />
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}

          {Object.keys(generatedContent).length === 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                还没有生成内容
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                填写左侧表单信息，开始生成标题文案
              </p>
            </div>
          )}
        </motion.div>
      </div>
      </div>
    </>
  );
}