import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../contexts/authContext';
import { APIContext } from '../contexts/apiContext';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Download,
  Share2,
  Save,
  Trash2,
  MessageCircle,
  Moon,
  Sun,
  User,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Image as ImageIcon,
  Layout,
  Code,
  MessageSquare,
  Settings,
  Layers,
  Hash,
  FileText
} from 'lucide-react';
import { generateContentEnhanced } from '../services/enhancedAIService';
import { EnhancedImageUploader } from '../components/EnhancedImageUploader';
import { XiaohongshuPublishButton } from '../components/XiaohongshuPublishModal';

// 定义生成历史类型
type GenerationHistory = {
  id: string;
  imageUrl: string;
  prompt: string;
  createdAt: Date;
};

const Home: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // 使用主题钩子
  const { toggleTheme, isDark } = useTheme();
  const { user, logout, isAdmin, state, initAuth } = useAuth();
  const {
    selectedModel,
    setSelectedModel,
    apiKeys,
    setApiKey,
    models,
    getCurrentApiKey
  } = React.useContext(APIContext);
  
  // 状态管理
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [history, setHistory] = useState<GenerationHistory[]>([]);
  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create');
  
  // 调试：打印用户信息
  React.useEffect(() => {
    console.log('Home.tsx - User:', user);
    console.log('Home.tsx - isAuthenticated:', state.isAuthenticated);
    console.log('Home.tsx - user?.role:', user?.role);
    console.log('Home.tsx - state.isAdmin:', state.isAdmin);
  }, [user, state.isAuthenticated, state.isAdmin]);

  // 组件挂载时重新初始化认证状态，确保与其他 AuthProvider 实例同步
  React.useEffect(() => {
    const checkAuth = async () => {
      // 只在 localStorage 中有登录信息但当前状态未同步时才重新初始化
      const hasToken = localStorage.getItem('auth_token');
      const hasUser = localStorage.getItem('auth_user');
      if (hasToken && hasUser && !state.isAuthenticated) {
        await initAuth();
      }
    };
    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isAuthenticated]);

  // 文件上传引用
  // const fileInputRef = useRef<HTMLInputElement>(null);

  // 登出处理
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // 检查是否有来自登录的重定向消息
  React.useEffect(() => {
    if (location.state?.message) {
      toast.success(location.state.message);
      // 清除状态以避免重复显示
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // 模拟生成历史数据
  React.useEffect(() => {
    const mockHistory: GenerationHistory[] = [
      {
        id: '1',
        imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=smartphone%20product%20photography&sign=0a491dca2044dc47bad3709c71ea88a7',
        prompt: '一款全新智能手机，高性能处理器，高清摄像头',
        createdAt: new Date(Date.now() - 86400000) // 1天前
      },
      {
        id: '2',
        imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=fashion%20clothing%20product&sign=28bc20634a55b825b44bfab05535732b',
        prompt: '时尚休闲服装，舒适面料，多种颜色选择',
        createdAt: new Date(Date.now() - 172800000) // 2天前
      }
    ];
    setHistory(mockHistory);
  }, []);

  // 生成内容
  const generateContent = async () => {
    if (uploadedImages.length === 0 || !description.trim()) {
      toast('请上传图片并输入描述文字');
      return;
    }

    if (!selectedModel) {
      toast('请选择一个AI模型');
      return;
    }

    setIsGenerating(true);
    
    try {
      // 调用增强的AI服务
      const response = await generateContentEnhanced({
        modelId: selectedModel,
        apiKey: getCurrentApiKey(),
        prompt: description,
        images: uploadedImages,
        styles: []
      }, {
        enableCache: true,
        priority: 2,
        cacheExpiry: 10 * 60 * 1000 // 10分钟缓存
      });
      
      if (response.success && response.data?.imageUrl) {
        setGeneratedImage(response.data.imageUrl);
        
        // 添加到历史记录
        const newHistoryItem: GenerationHistory = {
          id: Date.now().toString(),
          imageUrl: response.data.imageUrl,
          prompt: description + ` | 模型: ${models.find(m => m.id === selectedModel)?.name}`,
          createdAt: new Date()
        };
        
        setHistory([newHistoryItem, ...history]);
        
        toast('内容生成成功！');
      } else {
        toast(response.error || '生成内容失败，请重试');
      }
    } catch (error) {
      console.error('生成内容时发生错误:', error);
      // 错误已在enhancedAIService中处理并显示
    } finally {
      setIsGenerating(false);
    }
  };

  // 下载图片
  const downloadImage = () => {
    if (!generatedImage) return;
    
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `content_${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast('图片已下载');
  };

  // 分享图片
  const shareImage = () => {
    if (!generatedImage) return;
    toast('分享功能已触发');
  };

  // 保存到历史记录
  const saveToHistory = () => {
    if (!generatedImage || !description.trim()) return;
    
    const newHistoryItem: GenerationHistory = {
      id: Date.now().toString(),
      imageUrl: generatedImage,
      prompt: description,
      createdAt: new Date()
    };
    
    setHistory([newHistoryItem, ...history]);
    toast('已保存到历史记录');
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${isDark ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
      {/* 导航栏 - 固定定位 */}
      <header className={`fixed top-0 left-0 right-0 z-50 ${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border-b transition-all duration-300 shadow-sm`}>
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <motion.div 
              initial={{ rotate: 0 }}
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="text-indigo-500"
            >
              <Sparkles size={24} />
            </motion.div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">ContentCreator</h1>
          </div>
          
           {/* 桌面导航 */}
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#" className="font-medium hover:text-indigo-500 transition-colors">首页</a>
            <a href="/batch-title" className="font-medium hover:text-indigo-500 transition-colors flex items-center">
              <Layers className="mr-1" size={16} />
              标题文案
            </a>
            <a href="/ai-chat" className="font-medium hover:text-indigo-500 transition-colors flex items-center">
              <MessageSquare className="mr-1" size={16} />
              提示词
            </a>
            <a href="/prompt-library" className="font-medium hover:text-indigo-500 transition-colors flex items-center">
              <FileText className="mr-1" size={16} />
              提示词库
            </a>
            {state.isAuthenticated && state.isAdmin && (
              <a href="/admin/dashboard" className="font-medium hover:text-indigo-500 transition-colors flex items-center">
                <Settings className="mr-1" size={16} />
                管理后台
              </a>
            )}
          </nav>
          
          <div className="flex items-center space-x-4">
            {/* 主题切换按钮 */}
            <button onClick={toggleTheme}
              className={`p-2 rounded-full ${isDark ? 'bg-gray-800 text-yellow-300' : 'bg-gray-100 text-gray-700'} hover:opacity-80 transition-opacity`}
              aria-label="切换主题"
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            {/* 用户操作按钮 */}
            {state.isAuthenticated ? (
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
                    <User size={16} />
                  </div>
                  <span className="text-sm font-medium hidden sm:block">
                    {user?.username || '用户'}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className={`p-2 rounded-full ${isDark ? 'bg-gray-800' : 'bg-gray-100'} hover:opacity-80 transition-opacity`}
                  aria-label="登出"
                  title="登出"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => navigate('/login')}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
              >
                <User size={16} />
                <span>登录</span>
              </button>
            )}
            
            {/* 移动端菜单按钮 */}
            <button 
              className="md:hidden p-2 rounded-full"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="菜单"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
        
        {/* 移动端导航菜单 */}
        {isMenuOpen && (
          <motion.nav 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className={`md:hidden ${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border-t`}
          >
               <div className="container mx-auto px-4 py-3 flex flex-col space-y-3">
                <a href="#" className="py-2 font-medium hover:text-indigo-500 transition-colors">首页</a>
                <a href="/ai-chat" className="py-2 font-medium hover:text-indigo-500 transition-colors flex items-center">
                  <MessageSquare className="mr-1" size={16} />
                  提示词
                </a>
                <a href="/prompt-library" className="py-2 font-medium hover:text-indigo-500 transition-colors flex items-center">
                  <FileText className="mr-1" size={16} />
                  提示词库
                </a>
                {state.isAuthenticated && state.isAdmin && (
                  <a href="/admin/dashboard" className="py-2 font-medium hover:text-indigo-500 transition-colors flex items-center">
                    <Settings className="mr-1" size={16} />
                    管理后台
                  </a>
                )}
              </div>
          </motion.nav>
        )}
      </header>

      {/* 主内容区 - 添加padding-top以适应固定导航栏 */}
      <main className="flex-grow container mx-auto px-4 pt-20 pb-8">
        {/* 欢迎信息 */}
        <section className="mb-10 text-center">
          <motion.h2 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-[clamp(1.8rem,4vw,2.8rem)] font-bold mb-4"
          >
            智能生成专业级<span className="bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">电商/社媒</span>内容
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className={`text-lg max-w-2xl mx-auto ${isDark ? 'text-gray-300' : 'text-gray-600'}`}
          >
            上传图片，添加描述，一键生成符合电商平台和社交媒体要求的专业内容
           </motion.p>
         </section>
         
        {/* 标签页切换 */}
        <div className="flex justify-center mb-8 border-b border-gray-200 dark:border-gray-700">
          <button 
            className={`px-6 py-3 font-medium ${activeTab === 'create' 
              ? 'border-b-2 border-indigo-500 text-indigo-500' 
              : isDark ? 'text-gray-300' : 'text-gray-600'}`}
            onClick={() => setActiveTab('create')}
          >
            新建创作
          </button>
          <button 
            className={`px-6 py-3 font-medium ${activeTab === 'history' 
              ? 'border-b-2 border-indigo-500 text-indigo-500' 
              : isDark ? 'text-gray-300' : 'text-gray-600'}`}
            onClick={() => setActiveTab('history')}
          >
            创作历史
          </button>
        </div>
        
        {/* 新建创作页面 */}
        {activeTab === 'create' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* 左侧：输入区域 */}
            <div className={`rounded-2xl p-6 ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg transition-all duration-300`}>
              <h3 className="text-xl font-bold mb-6 flex items-center">
                <ImageIcon className="mr-2 text-indigo-500" />
                上传与设置
              </h3>
              
              {/* 图片上传区域 */}
              <EnhancedImageUploader
                onImagesChange={setUploadedImages}
                maxImages={10}
                maxSize={10}
                enableCompression={true}
                compressionOptions={{
                  maxWidth: 1920,
                  maxHeight: 1080,
                  quality: 0.85,
                  format: 'jpeg'
                }}
                isDark={isDark}
              />
              
              {/* 描述输入 */}
              <div className="mt-6">
                <label htmlFor="description" className="block text-sm font-medium mb-2">描述内容</label>
                <textarea 
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="描述您想要展示的产品特点、场景、氛围等..."
                  className={`w-full px-4 py-3 rounded-lg ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-gray-50 border-gray-300'
                  } border focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all`}
                  rows={4}
                />
              </div>
              
               {/* 模型选择 - 高亮区域，方便后续更换新的模型 */}
               <div className="mt-6">
                 <label className="block text-sm font-medium mb-2 flex items-center">
                   <Sparkles className="mr-2 text-indigo-500" size={16} />
                   选择AI模型
                 </label>
                 
                 {/* 模型选择下拉菜单 */}
                 <div className={`relative rounded-lg overflow-hidden ${
                   isDark 
                     ? 'bg-gray-700 border border-gray-600' 
                     : 'bg-gray-50 border border-gray-300'
                 } transition-all`}
                 >
                   <select
                     value={selectedModel || ''}
                     onChange={(e) => setSelectedModel(e.target.value)}
                     className={`w-full px-4 py-3 appearance-none bg-transparent outline-none ${
                       isDark ? 'text-white' : 'text-gray-800'
                     } pr-10 cursor-pointer`}
                   >
                     {models.map((model) => (
                       <option key={model.id} value={model.id}>
                         {model.name} ({model.provider})
                       </option>
                     ))}
                   </select>
                   <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                     <ChevronRight className={isDark ? 'text-gray-400' : 'text-gray-500'} />
                   </div>
                 </div>
                 
                 {/* 模型描述 */}
                 <p className={`mt-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                   {models.find(m => m.id === selectedModel)?.description}
                 </p>
              </div>
              
              {/* 生成按钮 */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                 onClick={generateContent}
                 disabled={isGenerating || uploadedImages.length === 0 || !description.trim()}
                 className={`w-full mt-8 py-3 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium transition-all ${
                   (isGenerating || uploadedImages.length === 0 || !description.trim()) 
                     ? 'opacity-70 cursor-not-allowed' 
                     : 'hover:opacity-90'}`}
              >
                {isGenerating ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>生成中...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <Sparkles size={18} />
                    <span>生成内容</span>
                  </div>
                )}
              </motion.button>
            </div>
            
            {/* 右侧：结果展示区域 */}
            <div className={`rounded-2xl p-6 ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg transition-all duration-300 h-full flex flex-col`}>
              <h3 className="text-xl font-bold mb-6 flex items-center">
                <Layout className="mr-2 text-indigo-500" />
                生成结果
              </h3>
               
               <div className="flex-grow flex flex-col">
                {isGenerating ? (
                  <div className="flex-grow flex flex-col items-center justify-center">
                    <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                    <p className="text-lg font-medium">正在智能生成内容...</p>
                    <p className={`mt-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      这可能需要几秒钟时间
                    </p>
                  </div>
                ) : generatedImage ? (
                  <div className="flex-grow flex flex-col">
                    <div className="relative flex-grow flex items-center justify-center">
                      <img 
                        src={generatedImage} 
                        alt="生成的内容" 
                        className="max-w-full max-h-[400px] object-contain rounded-lg"
                      />
                     </div>
                     
                     {/* 操作按钮 - 下载功能突出显示 */}
                     <div className="mt-6 space-y-4">
                        {/* 小红书发布按钮 */}
                        <XiaohongshuPublishButton
                          content={{
                            images: generatedImage ? [generatedImage] : [],
                            title: description.substring(0, 50) || '精彩分享',
                            content: description || '',
                            tags: ['电商', '产品', '推荐', '好物', '生活']
                          }}
                          size="md"
                        />
                        
                        {/* 打开AI对话按钮 */}
                         <motion.a
                          href="/ai-chat"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`w-full py-3 rounded-lg ${
                            isDark 
                              ? 'bg-gray-700 hover:bg-gray-600 border border-gray-600' 
                              : 'bg-white hover:bg-gray-50 border border-gray-200'
                          } text-white font-medium flex items-center justify-center space-x-2 transition-all`}
                        >
                          <MessageCircle size={18} className="text-indigo-500" />
                          <span>与AI助手讨论提示词</span>
                          <ChevronRight size={16} className="text-indigo-400" />
                        </motion.a>
                      {/* 主要下载按钮 */}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={downloadImage}
                        className="w-full py-3 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium flex items-center justify-center space-x-2 hover:opacity-90 transition-all"
                      >
                        <Download size={18} />
                        <span>下载生成结果</span>
                      </motion.button>
                      
                      {/* 其他操作按钮 */}
                      <div className="grid grid-cols-3 gap-3">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={shareImage}
                          className={`flex flex-col items-center justify-center p-3 rounded-lg ${
                            isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'
                          } transition-all`}
                        >
                          <Share2 size={20} className="mb-1 text-indigo-500" />
                          <span className="text-xs">分享</span>
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={saveToHistory}
                          className={`flex flex-col items-center justify-center p-3 rounded-lg ${
                            isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'
                          } transition-all`}
                        >
                          <Save size={20} className="mb-1 text-indigo-500" />
                          <span className="text-xs">保存</span>
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setGeneratedImage(null)}
                          className={`flex flex-col items-center justify-center p-3 rounded-lg ${
                            isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'
                          } transition-all`}
                        >
                          <Trash2 size={20} className="mb-1 text-red-500" />
                          <span className="text-xs">清除</span>
                        </motion.button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-grow flex flex-col items-center justify-center text-center p-8">
                    <div className={`p-4 rounded-full mb-4 ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                      <Code size={32} className="text-indigo-500" />
                    </div>
                    <h4 className="text-lg font-medium mb-2">还没有生成内容</h4>
                     <p className={`mb-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                       上传图片、添加描述，然后点击"生成内容"按钮
                     </p>
                     <button 
                       onClick={() => setActiveTab('create')}
                      className="px-4 py-2 bg-indigo-500 text-white rounded-full hover:bg-indigo-600 transition-colors"
                     >
                       开始创作
                     </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* 创作历史页面 */}
        {activeTab === 'history' && (
          <div className={`rounded-2xl p-6 ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg transition-all duration-300`}>
            <h3 className="text-xl font-bold mb-6">创作历史</h3>
            
            {history.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {history.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className={`rounded-xl overflow-hidden ${isDark ? 'bg-gray-700' : 'bg-gray-50'} shadow-md transition-all duration-300 hover:shadow-lg`}
                  >
                    <div className="relative">
                      <img 
                        src={item.imageUrl} 
                        alt={`Generated content ${item.id}`} 
                        className="w-full h-48 object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <p className={`text-sm mb-3 line-clamp-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {item.prompt}
                      </p>
                      <div className="flex justify-between items-center">
                        <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          {new Date(item.createdAt).toLocaleString('zh-CN')}
                        </span>
                        <button 
                          className="text-indigo-500 hover:text-indigo-600 transition-colors flex items-center text-sm"
                          onClick={() => {
                            setGeneratedImage(item.imageUrl);
                            setActiveTab('create');
                          }}
                        >
                          查看 <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className={`p-4 rounded-full mb-4 ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  <MessageSquare size={32} className="text-indigo-500" />
                </div>
                <h4 className="text-lg font-medium mb-2">暂无创作历史</h4>
                <p className={`mb-4 max-w-md ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  您的创作历史将保存在这里，方便您随时查看和使用之前生成的内容
                </p>
                <button 
                  onClick={() => setActiveTab('create')}
                  className="px-4 py-2 bg-indigo-500 text-white rounded-full hover:bg-indigo-600 transition-colors"
                >
                  开始创作
                </button>
              </div>
            )}
          </div>
        )}
        
        {/* 功能介绍区域 */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-center mb-12">为什么选择 ContentCreator</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div 
              whileHover={{ y: -5 }}
              className={`p-6 rounded-2xl ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg transition-all duration-300`}
            >
              <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mb-4">
                <Sparkles className="text-indigo-500" size={24} />
              </div>
              <h3 className="text-xl font-bold mb-2">AI 智能生成</h3>
              <p className={isDark ? 'text-gray-300' : 'text-gray-600'}>
                利用先进的人工智能技术，根据您的需求生成高质量的电商和社交媒体内容
              </p>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -5 }}
              className={`p-6 rounded-2xl ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg transition-all duration-300`}
            >
              <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mb-4">
                <Layout className="text-indigo-500" size={24} />
              </div>
              <h3 className="text-xl font-bold mb-2">简洁易用</h3>
              <p className={isDark ? 'text-gray-300' : 'text-gray-600'}>
                简单直观的操作界面，无需专业知识即可快速上手使用
              </p>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -5 }}
              className={`p-6 rounded-2xl ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg transition-all duration-300`}
            >
              <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mb-4">
                <Layout className="text-indigo-500" size={24} />
              </div>
              <h3 className="text-xl font-bold mb-2">一键导出使用</h3>
              <p className={isDark ? 'text-gray-300' : 'text-gray-600'}>
                生成的内容可直接下载或分享到各大电商平台和社交媒体，节省您的时间和精力
              </p>
            </motion.div>
          </div>
        </section>
      </main>

      {/* 页脚 */}
      <footer className={`mt-auto py-8 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border-t`}>
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Sparkles className="text-indigo-500" size={20} />
                <h3 className="font-bold text-lg">ContentCreator</h3>
              </div>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                智能生成专业级电商和社交媒体内容，提升您的品牌影响力
              </p>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">功能</h4>
              <ul className={`space-y-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                <li><a href="#" className="hover:text-indigo-500 transition-colors">图片生成</a></li>
                <li><a href="#" className="hover:text-indigo-500 transition-colors">文案创作</a></li>
                <li><a href="#" className="hover:text-indigo-500 transition-colors">API集成</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">支持</h4>
              <ul className={`space-y-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                <li><a href="#" className="hover:text-indigo-500 transition-colors">帮助中心</a></li>
                <li><a href="#" className="hover:text-indigo-500 transition-colors">教程</a></li>
                <li><a href="#" className="hover:text-indigo-500 transition-colors">联系我们</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">法律</h4>
              <ul className={`space-y-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                <li><a href="#" className="hover:text-indigo-500 transition-colors">隐私政策</a></li>
                <li><a href="#" className="hover:text-indigo-500 transition-colors">服务条款</a></li>
                <li><a href="#" className="hover:text-indigo-500 transition-colors">版权信息</a></li>
              </ul>
            </div>
          </div>
          
          <div className={`mt-8 pt-6 border-t ${isDark ? 'border-gray-800' : 'border-gray-200'} flex flex-col md:flex-row justify-between items-center`}>
            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
              © 2025 ContentCreator. 保留所有权利。
            </p>
            
            <div className="flex space-x-4 mt-4 md:mt-0">
              <a href="#" className={`text-${isDark ? 'gray-400 hover:text-white' : 'gray-600 hover:text-indigo-500'} transition-colors`}>
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" className={`text-${isDark ? 'gray-400 hover:text-white' : 'gray-600 hover:text-indigo-500'} transition-colors`}>
                <i className="fab fa-facebook"></i>
              </a>
              <a href="#" className={`text-${isDark ? 'gray-400 hover:text-white' : 'gray-600 hover:text-indigo-500'} transition-colors`}>
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#" className={`text-${isDark ? 'gray-400 hover:text-white' : 'gray-600 hover:text-indigo-500'} transition-colors`}>
                <i className="fab fa-linkedin"></i>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;