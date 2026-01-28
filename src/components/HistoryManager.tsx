import React, { useState, useEffect, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { motion } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Calendar, 
  Tag, 
  Download, 
  Trash2, 
  Share2, 
  Eye, 
  Heart,
  Clock,
  Grid3x3,
  List,
  ChevronDown
} from 'lucide-react';
import { toast } from 'sonner';
import { HoverScale } from './animations/AnimatedComponents';

// 历史记录类型
export interface GenerationHistory {
  id: string;
  imageUrl: string;
  prompt: string;
  style: string;
  createdAt: Date;
  tags?: string[];
  isFavorite?: boolean;
  metadata?: {
    model?: string;
    processingTime?: number;
    originalSize?: number;
    compressedSize?: number;
  };
}

// 历史记录管理Hook参数
interface UseHistoryManagementProps {
  initialHistory?: GenerationHistory[];
  maxHistory?: number;
}

// 历史记录管理Hook
export const useHistoryManagement = ({
  initialHistory = [],
  maxHistory = 100
}: UseHistoryManagementProps = {}) => {
  const [history, setHistory] = useState<GenerationHistory[]>(initialHistory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name' | 'favorite'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // 从localStorage加载历史记录
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('generationHistory');
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory).map((item: any) => ({
          ...item,
          createdAt: new Date(item.createdAt)
        }));
        setHistory(parsed);
      }
    } catch (error) {
      console.error('Failed to load history from localStorage:', error);
    }
  }, []);

  // 保存历史记录到localStorage
  useEffect(() => {
    try {
      localStorage.setItem('generationHistory', JSON.stringify(history));
    } catch (error) {
      console.error('Failed to save history to localStorage:', error);
    }
  }, [history]);

  // 添加新的历史记录
  const addHistoryItem = (item: Omit<GenerationHistory, 'id' | 'createdAt'>) => {
    const newItem: GenerationHistory = {
      ...item,
      id: Date.now().toString(),
      createdAt: new Date(),
      isFavorite: false,
      tags: item.tags || []
    };

    setHistory(prev => [newItem, ...prev].slice(0, maxHistory));
    toast('已添加到历史记录');
    return newItem;
  };

  // 删除历史记录项
  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    toast('已删除历史记录');
  };

  // 批量删除
  const deleteMultipleItems = (ids: string[]) => {
    setHistory(prev => prev.filter(item => !ids.includes(item.id)));
    toast(`已删除 ${ids.length} 条记录`);
  };

  // 切换收藏状态
  const toggleFavorite = (id: string) => {
    setHistory(prev => prev.map(item =>
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    ));
  };

  // 添加标签
  const addTag = (id: string, tag: string) => {
    setHistory(prev => prev.map(item =>
      item.id === id 
        ? { ...item, tags: [...(item.tags || []), tag] }
        : item
    ));
  };

  // 移除标签
  const removeTag = (id: string, tag: string) => {
    setHistory(prev => prev.map(item =>
      item.id === id 
        ? { ...item, tags: (item.tags || []).filter(t => t !== tag) }
        : item
    ));
  };

  // 清空历史记录
  const clearHistory = () => {
    setHistory([]);
    toast('历史记录已清空');
  };

  // 获取所有标签
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    history.forEach(item => item.tags?.forEach(tag => tags.add(tag)));
    return Array.from(tags);
  }, [history]);

  // 过滤和排序后的历史记录
  const filteredAndSortedHistory = useMemo(() => {
    let filtered = [...history];

    // 搜索过滤
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.prompt.toLowerCase().includes(query) ||
        item.style.toLowerCase().includes(query) ||
        item.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // 标签过滤
    if (selectedTags.length > 0) {
      filtered = filtered.filter(item =>
        selectedTags.some(tag => item.tags?.includes(tag))
      );
    }

    // 日期过滤
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(todayStart.getTime() - 30 * 24 * 60 * 60 * 1000);

    switch (dateFilter) {
      case 'today':
        filtered = filtered.filter(item => item.createdAt >= todayStart);
        break;
      case 'week':
        filtered = filtered.filter(item => item.createdAt >= weekStart);
        break;
      case 'month':
        filtered = filtered.filter(item => item.createdAt >= monthStart);
        break;
    }

    // 排序
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
        break;
      case 'name':
        filtered.sort((a, b) => a.prompt.localeCompare(b.prompt));
        break;
      case 'favorite':
        filtered.sort((a, b) => (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0));
        break;
    }

    return filtered;
  }, [history, searchQuery, selectedTags, dateFilter, sortBy]);

  return {
    history,
    filteredAndSortedHistory,
    allTags,
    searchQuery,
    setSearchQuery,
    selectedTags,
    setSelectedTags,
    dateFilter,
    setDateFilter,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    addHistoryItem,
    deleteHistoryItem,
    deleteMultipleItems,
    toggleFavorite,
    addTag,
    removeTag,
    clearHistory
  };
};

// 历史记录管理组件
interface HistoryManagerProps {
  history: GenerationHistory[];
  onImageSelect: (image: GenerationHistory) => void;
  onImageEdit?: (image: GenerationHistory) => void;
  onBatchAction?: (ids: string[], action: 'delete' | 'download' | 'share') => void;
  isDark?: boolean;
}

export const HistoryManager: React.FC<HistoryManagerProps> = ({
  history,
  onImageSelect,
  onBatchAction,
  isDark = false
}) => {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // 切换选择项
  const toggleSelection = (id: string) => {
    setSelectedItems(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  // 批量操作
  const handleBatchAction = (action: 'delete' | 'download' | 'share') => {
    if (selectedItems.length === 0) {
      toast('请先选择要操作的项目');
      return;
    }

    if (action === 'delete') {
      if (confirm(`确定要删除 ${selectedItems.length} 条记录吗？`)) {
        onBatchAction?.(selectedItems, action);
        setSelectedItems([]);
      }
    } else {
      onBatchAction?.(selectedItems, action);
    }
  };

  // 下载图片
  const downloadImage = (item: GenerationHistory) => {
    const link = document.createElement('a');
    link.href = item.imageUrl;
    link.download = `generated_${item.id}.jpg`;
    link.click();
    toast('图片已下载');
  };

  // 分享图片
  const shareImage = (item: GenerationHistory) => {
    if (navigator.share) {
      navigator.share({
        title: '生成的图片',
        text: item.prompt,
        url: item.imageUrl
      }).then(() => toast('分享成功'))
        .catch(() => toast('分享已取消'));
    } else {
      // 复制到剪贴板
      navigator.clipboard.writeText(item.imageUrl)
        .then(() => toast('图片链接已复制到剪贴板'))
        .catch(() => toast('复制失败'));
    }
  };

  return (
    <div className="space-y-4">
      {/* 搜索和筛选栏 */}
      <div className="flex flex-col md:flex-row gap-4 items-center">
        {/* 搜索框 */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="搜索历史记录..."
            className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
              isDark
                ? 'bg-gray-800 border-gray-700 text-white'
                : 'bg-white border-gray-300'
            } focus:ring-2 focus:ring-indigo-500 focus:border-transparent`}
          />
        </div>

        {/* 操作按钮 */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2 rounded-lg flex items-center space-x-2 ${
              isDark ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-100 border border-gray-300'
            }`}
          >
            <Filter size={16} />
            <span>筛选</span>
            <ChevronDown size={16} />
          </button>

          {selectedItems.length > 0 && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">
                已选择 {selectedItems.length} 项
              </span>
              <button
                onClick={() => handleBatchAction('delete')}
                className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200"
                title="删除选中项"
              >
                <Trash2 size={16} />
              </button>
              <button
                onClick={() => handleBatchAction('download')}
                className="p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200"
                title="下载选中项"
              >
                <Download size={16} />
              </button>
            </div>
          )}

          {/* 视图切换 */}
          <div className="flex items-center space-x-1 p-1 rounded-lg bg-gray-100 dark:bg-gray-800">
            <button
              className={`p-1 rounded ${isDark ? 'text-gray-300' : 'text-gray-600'}`}
              title="网格视图"
            >
              <Grid3x3 size={16} />
            </button>
            <button
              className={`p-1 rounded ${isDark ? 'text-gray-300' : 'text-gray-600'}`}
              title="列表视图"
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* 筛选面板 */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`p-4 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* 日期筛选 */}
              <div>
                <label className="block text-sm font-medium mb-2 flex items-center">
                  <Calendar size={16} className="mr-1" />
                  时间范围
                </label>
                <select
                  className={`w-full p-2 rounded-lg border ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300'
                  }`}
                >
                  <option value="all">全部时间</option>
                  <option value="today">今天</option>
                  <option value="week">最近7天</option>
                  <option value="month">最近30天</option>
                </select>
              </div>

              {/* 标签筛选 */}
              <div>
                <label className="block text-sm font-medium mb-2 flex items-center">
                  <Tag size={16} className="mr-1" />
                  标签
                </label>
                <select
                  className={`w-full p-2 rounded-lg border ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300'
                  }`}
                >
                  <option value="">全部标签</option>
                  <option value="产品">产品</option>
                  <option value="人像">人像</option>
                  <option value="风景">风景</option>
                </select>
              </div>

              {/* 排序 */}
              <div>
                <label className="block text-sm font-medium mb-2">排序方式</label>
                <select
                  className={`w-full p-2 rounded-lg border ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300'
                  }`}
                >
                  <option value="newest">最新优先</option>
                  <option value="oldest">最旧优先</option>
                  <option value="name">按名称</option>
                  <option value="favorite">收藏优先</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 历史记录列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {history.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <HoverScale>
              <div
                className={`relative rounded-lg overflow-hidden ${
                  isDark ? 'bg-gray-800' : 'bg-white'
                } shadow-lg hover:shadow-xl transition-all cursor-pointer ${
                  selectedItems.includes(item.id) ? 'ring-2 ring-indigo-500' : ''
                }`}
              >
                {/* 选择框 */}
                <div className="absolute top-2 left-2 z-10">
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(item.id)}
                    onChange={() => toggleSelection(item.id)}
                    className="w-4 h-4 text-indigo-600 bg-white border-gray-300 rounded focus:ring-indigo-500"
                  />
                </div>

                {/* 收藏按钮 */}
                <button
                  className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    // toggleFavorite(item.id);
                  }}
                >
                  <Heart
                    size={16}
                    className={item.isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}
                  />
                </button>

                {/* 图片 */}
                <img
                  src={item.imageUrl}
                  alt={item.prompt}
                  className="w-full h-48 object-cover"
                  onClick={() => onImageSelect(item)}
                />

                {/* 信息 */}
                <div className="p-3">
                  <h4 className="font-medium text-sm mb-1 truncate">{item.prompt}</h4>
                  <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mb-2`}>
                    {item.style}
                  </p>

                  {/* 标签 */}
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {item.tags.map(tag => (
                        <span
                          key={tag}
                          className={`px-2 py-0.5 text-xs rounded-full ${
                            isDark ? 'bg-gray-700' : 'bg-gray-100'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* 时间和操作 */}
                  <div className="flex items-center justify-between">
                    <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} flex items-center`}>
                      <Clock size={12} className="mr-1" />
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>

                    <div className="flex space-x-1">
                      <button
                        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          onImageSelect(item);
                        }}
                        title="查看"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadImage(item);
                        }}
                        title="下载"
                      >
                        <Download size={14} />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          shareImage(item);
                        }}
                        title="分享"
                      >
                        <Share2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </HoverScale>
          </motion.div>
        ))}
      </div>

      {/* 空状态 */}
      {history.length === 0 && (
        <div className="text-center py-12">
          <div className={`w-16 h-16 rounded-full mx-auto mb-4 ${isDark ? 'bg-gray-800' : 'bg-gray-100'} flex items-center justify-center`}>
            <Clock size={24} className={isDark ? 'text-gray-600' : 'text-gray-400'} />
          </div>
          <h3 className="text-lg font-medium mb-2">暂无历史记录</h3>
          <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            您生成的内容将保存在这里
          </p>
        </div>
      )}
    </div>
  );
};