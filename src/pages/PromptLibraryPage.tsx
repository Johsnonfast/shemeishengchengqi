import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/authContext';
import { promptService, Prompt } from '../services/promptService';
import { toast } from 'sonner';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Copy,
  Heart,
  ChevronRight,
  Filter,
  Grid,
  List,
  Lightbulb,
  FileText,
  Tag,
  Eye,
  RefreshCw
} from 'lucide-react';
import NavigationBar from '../components/NavigationBar';

const PROMPT_CATEGORIES = [
  { id: 'product', name: '产品相关', icon: <Lightbulb size={16} /> },
  { id: 'platform', name: '平台相关', icon: <FileText size={16} /> },
  { id: 'strategy', name: '策略与技巧', icon: <Search size={16} /> },
  { id: 'seasonal', name: '节日与活动', icon: <Tag size={16} /> },
  { id: 'custom', name: '自定义', icon: <Plus size={16} /> }
];

export default function PromptLibraryPage() {
  const navigate = useNavigate();
  const { user, state } = useAuth();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [filteredPrompts, setFilteredPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showOnlyMine, setShowOnlyMine] = useState(false);
  
  // 模态框状态
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);
  
  // 表单状态
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'product',
    tags: [] as string[],
    isPublic: false
  });
  const [tagInput, setTagInput] = useState('');

  // 加载提示词
  useEffect(() => {
    loadPrompts();
  }, [showOnlyMine, state.isAuthenticated]);

  // 过滤提示词
  useEffect(() => {
    let filtered = [...prompts];

    // 按用户过滤：如果是"我的"，只显示用户创建的
    if (showOnlyMine && state.isAuthenticated) {
      filtered = filtered.filter(p => p.userId === user?.id);
    }
    // 如果不是"我的"，显示所有公开的和用户自己创建的
    else if (state.isAuthenticated) {
      filtered = filtered.filter(p => p.isPublic || p.userId === user?.id);
    }
    // 未登录：只显示公开的
    else {
      filtered = filtered.filter(p => p.isPublic);
    }

    // 按分类过滤
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    // 按搜索词过滤
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.content.toLowerCase().includes(query) ||
        p.tags.some(t => t.toLowerCase().includes(query))
      );
    }

    setFilteredPrompts(filtered);
  }, [prompts, selectedCategory, showOnlyMine, searchQuery, state.isAuthenticated, user]);

  const loadPrompts = async () => {
    try {
      setLoading(true);
      // 登录用户加载所有公开的和自己创建的，未登录只加载公开的
      const filters = state.isAuthenticated ? {} : { isPublic: true };
      console.log('加载提示词 - filters:', filters, 'isAuthenticated:', state.isAuthenticated);
      const { prompts: loadedPrompts } = await promptService.getPrompts(filters);
      console.log('加载提示词 - 结果数量:', loadedPrompts.length);
      setPrompts(loadedPrompts);
    } catch (error) {
      console.error('加载提示词失败:', error);
      toast.error('加载提示词失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.isAuthenticated) {
      toast.error('请先登录');
      navigate('/login');
      return;
    }

    try {
      console.log('创建提示词 - formData:', formData);

      const result = await promptService.createPrompt(formData);
      console.log('创建提示词 - result:', result);

      toast.success('创建成功');
      setShowCreateModal(false);
      resetForm();
      loadPrompts();
    } catch (error) {
      console.error('创建失败:', error);
      toast.error('创建失败，请稍后重试');
    }
  };

  const handleEditPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPrompt) return;

    try {
      await promptService.updatePrompt(editingPrompt.id, formData);
      toast.success('更新成功');
      setShowEditModal(false);
      resetForm();
      setEditingPrompt(null);
      loadPrompts();
    } catch (error) {
      console.error('更新失败:', error);
      toast.error('更新失败');
    }
  };

  const handleDeletePrompt = async (id: string) => {
    if (!confirm('确定要删除这个提示词吗？')) return;

    try {
      await promptService.deletePrompt(id);
      toast.success('删除成功');
      loadPrompts();
    } catch (error) {
      console.error('删除失败:', error);
      toast.error('删除失败');
    }
  };

  const handleUsePrompt = async (prompt: Prompt) => {
    try {
      // 保存到临时存储，用于跳转后使用
      localStorage.setItem('tempPrompt', prompt.content);
      localStorage.setItem('tempPromptTitle', prompt.title);
      
      // 增加使用次数
      await promptService.usePrompt(prompt.id);
      loadPrompts();
      
      toast.success('提示词已应用');
      navigate('/ai-chat');
    } catch (error) {
      console.error('应用失败:', error);
      toast.error('应用失败');
    }
  };

  const handleCopyPrompt = async (prompt: Prompt) => {
    try {
      if (!state.isAuthenticated) {
        toast.error('请先登录');
        navigate('/login');
        return;
      }

      await promptService.copyPrompt(prompt.id);
      toast.success('复制成功');
      loadPrompts();
    } catch (error) {
      console.error('复制失败:', error);
      toast.error('复制失败');
    }
  };

  const handleLikePrompt = async (id: string) => {
    try {
      await promptService.likePrompt(id);
      loadPrompts();
    } catch (error) {
      console.error('点赞失败:', error);
    }
  };

  const openEditModal = (prompt: Prompt) => {
    setEditingPrompt(prompt);
    setFormData({
      title: prompt.title,
      content: prompt.content,
      category: prompt.category,
      tags: prompt.tags || [],
      isPublic: prompt.isPublic
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      category: 'product',
      tags: [],
      isPublic: false
    });
    setTagInput('');
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()]
      });
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(t => t !== tag)
    });
  };

  const canEdit = (prompt: Prompt) => {
    return state.isAuthenticated && (prompt.userId === user?.id || user?.role === 'admin');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">
      {/* 导航栏 */}
      <NavigationBar currentPage="prompt-library" />

      <div className="max-w-7xl mx-auto pt-20 pb-8 px-4">
        {/* 头部 */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">提示词库</h1>
            <p className="text-gray-600">
              探索、创建和管理您的AI提示词，提升生成效果
            </p>
          </div>
          {state.isAuthenticated && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center justify-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl"
            >
              <Plus className="mr-2" size={20} />
              <span className="font-semibold">新建提示词</span>
            </button>
          )}
        </div>

        {/* 搜索和筛选 */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="搜索提示词..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter size={20} className="text-gray-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">全部分类</option>
                {PROMPT_CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            {state.isAuthenticated && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showOnlyMine}
                  onChange={(e) => setShowOnlyMine(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <span className="text-gray-700">只看我的</span>
              </label>
            )}

            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-400 hover:bg-gray-100'}`}
              >
                <Grid size={20} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-400 hover:bg-gray-100'}`}
              >
                <List size={20} />
              </button>
              <button
                onClick={loadPrompts}
                className="p-2 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <RefreshCw size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* 提示词列表 */}
        {filteredPrompts.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <FileText size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">暂无提示词</h3>
            <p className="text-gray-600 mb-6">
              {searchQuery ? '没有找到匹配的提示词，请尝试其他搜索词' : showOnlyMine ? '您还没有创建任何提示词，开始创建您的第一个提示词吧！' : '暂无提示词，开始创建您的第一个提示词吧！'}
            </p>
            {state.isAuthenticated && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl"
              >
                <Plus className="mr-2" size={20} />
                <span className="font-semibold">创建提示词</span>
              </button>
            )}
          </div>
        ) : (
          <div className={
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
          }>
            {filteredPrompts.map(prompt => (
              <div
                key={prompt.id}
                className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-gray-900 mb-1">
                      {prompt.title}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      {PROMPT_CATEGORIES.find(c => c.id === prompt.category)?.icon}
                      <span>
                        {PROMPT_CATEGORIES.find(c => c.id === prompt.category)?.name}
                      </span>
                      {prompt.isPublic && (
                        <Eye size={14} className="text-green-500" />
                      )}
                    </div>
                  </div>
                  {canEdit(prompt) && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(prompt)}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDeletePrompt(prompt.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-gray-600 mb-4 line-clamp-3">
                  {prompt.content}
                </p>

                {prompt.tags && prompt.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {prompt.tags.slice(0, 3).map(tag => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-indigo-50 text-indigo-600 text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <button
                      onClick={() => handleLikePrompt(prompt.id)}
                      className="flex items-center gap-1 hover:text-red-500 transition-colors"
                    >
                      <Heart size={16} />
                      {prompt.likes}
                    </button>
                    <span className="flex items-center gap-1">
                      <Eye size={16} />
                      {prompt.usageCount}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUsePrompt(prompt)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      使用
                      <ChevronRight size={16} />
                    </button>
                    {state.isAuthenticated && !prompt.userId && (
                      <button
                        onClick={() => handleCopyPrompt(prompt)}
                        className="flex items-center gap-1 px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <Copy size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 创建/编辑提示词模态框 */}
      {(showCreateModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[60]">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-900">
                {showEditModal ? '编辑提示词' : '创建新提示词'}
              </h2>
            </div>

            <form onSubmit={showEditModal ? handleEditPrompt : handleCreatePrompt} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  标题 *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="例如：电子产品电商图片生成"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  分类 *
                </label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  {PROMPT_CATEGORIES.filter(c => c.id !== 'custom').map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  内容 *
                </label>
                <textarea
                  required
                  rows={6}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="输入提示词的具体内容..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  标签
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="输入标签后按回车"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    添加
                  </button>
                </div>
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map(tag => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-600 text-sm rounded-full"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="hover:text-red-600"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={formData.isPublic}
                  onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                  className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <label htmlFor="isPublic" className="ml-2 text-sm text-gray-700">
                  公开分享（其他用户可以看到和使用）
                </label>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setShowEditModal(false);
                    resetForm();
                    setEditingPrompt(null);
                  }}
                  className="flex-1 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  {showEditModal ? '更新' : '创建'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
