import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.DEPLOY_RUN_PORT || 3000;

// 中间件
app.use(express.json());

// 内存中存储用户数据（生产环境应使用数据库）
const users = new Map();

// 初始化默认管理员用户
const adminUser = {
  id: 'admin-1',
  username: 'admin',
  email: 'admin@example.com',
  password: 'admin123', // 实际应该加密
  role: 'admin',
  isActive: true,
  createdAt: new Date().toISOString()
};
users.set('admin', adminUser);

// 内存中存储token
const tokens = new Map();

// 内存中存储提示词
const prompts = new Map();

// 初始化默认提示词
const defaultPrompts = [
  {
    id: 'prompt-1',
    title: '电子产品电商图片生成',
    content: '如何为电子产品创建吸引人的电商图片，突出产品特点和科技感',
    category: 'product',
    tags: ['电子产品', '电商', '图片'],
    userId: null,
    isPublic: true,
    usageCount: 0,
    likes: 5,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'prompt-2',
    title: '服装社媒推广文案',
    content: '生成适合Instagram展示的服装产品推广文案，突出时尚元素和穿搭灵感',
    category: 'platform',
    tags: ['服装', '社媒', 'Instagram', '文案'],
    userId: null,
    isPublic: true,
    usageCount: 0,
    likes: 8,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'prompt-3',
    title: '节日促销活动设计',
    content: '节日促销活动的视觉设计建议，包括色彩搭配、元素选择和情感营造',
    category: 'seasonal',
    tags: ['节日', '促销', '设计', '视觉'],
    userId: null,
    isPublic: true,
    usageCount: 0,
    likes: 6,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'prompt-4',
    title: '产品转化率优化',
    content: '如何优化产品描述以提高转化率，包括卖点提炼、文案结构和信任建立',
    category: 'strategy',
    tags: ['转化率', '产品描述', '文案'],
    userId: null,
    isPublic: true,
    usageCount: 0,
    likes: 10,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'prompt-5',
    title: 'TikTok短视频展示',
    content: 'TikTok短视频产品展示技巧，包括节奏把控、视觉效果和互动设计',
    category: 'platform',
    tags: ['TikTok', '短视频', '展示', '互动'],
    userId: null,
    isPublic: true,
    usageCount: 0,
    likes: 7,
    isActive: true,
    createdAt: new Date().toISOString()
  }
];

defaultPrompts.forEach(prompt => prompts.set(prompt.id, prompt));

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 用户注册API
app.post('/api/auth/register', (req, res) => {
  const { username, email, password, role = 'user' } = req.body;
  
  // 简单验证
  if (!username || !email || !password) {
    return res.status(400).json({ error: '用户名、邮箱和密码不能为空' });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ error: '密码长度至少6位' });
  }
  
  if (users.has(username)) {
    return res.status(400).json({ error: '用户名已存在' });
  }
  
  // 创建新用户
  const newUser = {
    id: 'user-' + Date.now(),
    username,
    email,
    password, // 实际应该加密存储
    role,
    isActive: true,
    createdAt: new Date().toISOString()
  };
  
  users.set(username, newUser);
  
  console.log(`注册新用户: ${username} (${role})`);
  
  res.json({
    success: true,
    user: {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      isActive: newUser.isActive,
      createdAt: newUser.createdAt
    }
  });
});

// 用户登录API
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }
  
  const user = users.get(username);
  
  if (!user) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }
  
  if (user.password !== password) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }
  
  if (!user.isActive) {
    return res.status(401).json({ error: '账户已被禁用' });
  }
  
  // 生成token
  const token = 'token-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  
  // 存储token关联用户信息
  tokens.set(token, {
    userId: user.id,
    username: user.username,
    role: user.role,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24小时后过期
  });
  
  console.log(`用户登录: ${username} (${user.role})`);
  
  res.json({
    success: true,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      lastLogin: new Date().toISOString()
    },
    token: token,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  });
});

// Token验证API
app.get('/api/auth/verify', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: '缺少认证令牌' });
  }
  
  const tokenData = tokens.get(token);
  
  if (!tokenData) {
    return res.status(401).json({ error: '无效的令牌' });
  }
  
  // 检查token是否过期
  const expiresAt = new Date(tokenData.expiresAt);
  if (expiresAt < new Date()) {
    tokens.delete(token);
    return res.status(401).json({ error: '令牌已过期' });
  }
  
  // 查找用户信息
  const user = Array.from(users.values()).find(u => u.id === tokenData.userId);
  
  if (!user || !user.isActive) {
    tokens.delete(token);
    return res.status(401).json({ error: '用户不存在或已被禁用' });
  }
  
  res.json({
    success: true,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt
    }
  });
});

// 用户登出API
app.post('/api/auth/logout', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (token && tokens.has(token)) {
    const tokenData = tokens.get(token);
    console.log(`用户登出: ${tokenData.username}`);
    tokens.delete(token);
  }
  
  res.json({ success: true, message: '登出成功' });
});

// 修改密码API
app.post('/api/auth/change-password', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const { oldPassword, newPassword } = req.body;
  
  if (!token) {
    return res.status(401).json({ error: '需要登录' });
  }
  
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ error: '原密码和新密码不能为空' });
  }
  
  if (newPassword.length < 6) {
    return res.status(400).json({ error: '新密码长度至少6位' });
  }
  
  const tokenData = tokens.get(token);
  if (!tokenData) {
    return res.status(401).json({ error: '无效的令牌' });
  }
  
  const user = Array.from(users.values()).find(u => u.id === tokenData.userId);
  if (!user) {
    return res.status(401).json({ error: '用户不存在' });
  }
  
  if (user.password !== oldPassword) {
    return res.status(400).json({ error: '原密码错误' });
  }
  
  // 更新密码
  user.password = newPassword;
  users.set(user.username, user);
  
  console.log(`用户修改密码: ${user.username}`);
  
  res.json({ success: true, message: '密码修改成功' });
});

// ==================== 提示词管理API ====================

// 获取提示词列表
app.get('/api/prompts', (req, res) => {
  try {
    const { category, userId, isPublic, search, page = 1, limit = 20 } = req.query;
    
    let filteredPrompts = Array.from(prompts.values());
    
    // 过滤分类
    if (category) {
      filteredPrompts = filteredPrompts.filter(p => p.category === category);
    }
    
    // 过滤用户ID
    if (userId) {
      filteredPrompts = filteredPrompts.filter(p => p.userId === userId || p.userId === null);
    }
    
    // 过滤公开状态
    if (isPublic !== undefined) {
      filteredPrompts = filteredPrompts.filter(p => p.isPublic === (isPublic === 'true'));
    }
    
    // 搜索关键词
    if (search) {
      const searchLower = search.toLowerCase();
      filteredPrompts = filteredPrompts.filter(p => 
        p.title.toLowerCase().includes(searchLower) ||
        p.content.toLowerCase().includes(searchLower) ||
        p.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }
    
    // 只返回激活的提示词
    filteredPrompts = filteredPrompts.filter(p => p.isActive);
    
    // 分页
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedPrompts = filteredPrompts.slice(startIndex, startIndex + limitNum);
    
    // 按使用次数和创建时间排序
    paginatedPrompts.sort((a, b) => b.usageCount - a.usageCount);
    
    res.json({
      success: true,
      prompts: paginatedPrompts,
      total: filteredPrompts.length,
      page: pageNum,
      limit: limitNum
    });
  } catch (error) {
    console.error('获取提示词列表失败:', error);
    res.status(500).json({ error: '获取提示词列表失败' });
  }
});

// 获取热门提示词
app.get('/api/prompts/popular', (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const allPrompts = Array.from(prompts.values())
      .filter(p => p.isActive && p.isPublic)
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, parseInt(limit));
    
    res.json({ success: true, prompts: allPrompts });
  } catch (error) {
    console.error('获取热门提示词失败:', error);
    res.status(500).json({ error: '获取热门提示词失败' });
  }
});

// 获取单个提示词
app.get('/api/prompts/:id', (req, res) => {
  try {
    const { id } = req.params;
    const prompt = prompts.get(id);
    
    if (!prompt) {
      return res.status(404).json({ error: '提示词不存在' });
    }
    
    if (!prompt.isActive) {
      return res.status(404).json({ error: '提示词已被停用' });
    }
    
    res.json({ success: true, prompt });
  } catch (error) {
    console.error('获取提示词失败:', error);
    res.status(500).json({ error: '获取提示词失败' });
  }
});

// 创建提示词
app.post('/api/prompts', (req, res) => {
  try {
    const { title, content, category, tags = [], isPublic = false } = req.body;
    
    if (!title || !content || !category) {
      return res.status(400).json({ error: '标题、内容和分类不能为空' });
    }
    
    // 获取当前用户ID（如果有token）
    const token = req.headers.authorization?.replace('Bearer ', '');
    let userId = null;
    if (token) {
      const tokenData = tokens.get(token);
      if (tokenData) {
        userId = tokenData.userId;
      }
    }
    
    const newPrompt = {
      id: `prompt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: title.trim(),
      content: content.trim(),
      category: category.trim(),
      tags: Array.isArray(tags) ? tags : [],
      userId,
      isPublic,
      usageCount: 0,
      likes: 0,
      isActive: true,
      createdAt: new Date().toISOString(),
      lastUsedAt: null
    };
    
    prompts.set(newPrompt.id, newPrompt);
    
    console.log(`创建提示词: ${newPrompt.title} by ${userId || '系统'}`);
    
    res.json({ success: true, prompt: newPrompt });
  } catch (error) {
    console.error('创建提示词失败:', error);
    res.status(500).json({ error: '创建提示词失败' });
  }
});

// 更新提示词
app.put('/api/prompts/:id', (req, res) => {
  try {
    const { id } = req.params;
    const prompt = prompts.get(id);
    
    if (!prompt) {
      return res.status(404).json({ error: '提示词不存在' });
    }
    
    // 检查权限：只有创建者或管理员可以修改
    const token = req.headers.authorization?.replace('Bearer ', '');
    const tokenData = tokens.get(token);
    
    if (!tokenData) {
      return res.status(401).json({ error: '需要登录' });
    }
    
    const user = Array.from(users.values()).find(u => u.id === tokenData.userId);
    if (!user) {
      return res.status(401).json({ error: '用户不存在' });
    }
    
    if (prompt.userId !== user.id && user.role !== 'admin') {
      return res.status(403).json({ error: '没有权限修改此提示词' });
    }
    
    // 更新字段
    const { title, content, category, tags, isPublic, isActive } = req.body;
    
    if (title) prompt.title = title.trim();
    if (content) prompt.content = content.trim();
    if (category) prompt.category = category.trim();
    if (tags) prompt.tags = Array.isArray(tags) ? tags : prompt.tags;
    if (isPublic !== undefined) prompt.isPublic = isPublic;
    if (isActive !== undefined) prompt.isActive = isActive;
    prompt.updatedAt = new Date().toISOString();
    
    prompts.set(id, prompt);
    
    console.log(`更新提示词: ${prompt.title} by ${user.username}`);
    
    res.json({ success: true, prompt });
  } catch (error) {
    console.error('更新提示词失败:', error);
    res.status(500).json({ error: '更新提示词失败' });
  }
});

// 删除提示词
app.delete('/api/prompts/:id', (req, res) => {
  try {
    const { id } = req.params;
    const prompt = prompts.get(id);
    
    if (!prompt) {
      return res.status(404).json({ error: '提示词不存在' });
    }
    
    // 检查权限：只有创建者或管理员可以删除
    const token = req.headers.authorization?.replace('Bearer ', '');
    const tokenData = tokens.get(token);
    
    if (!tokenData) {
      return res.status(401).json({ error: '需要登录' });
    }
    
    const user = Array.from(users.values()).find(u => u.id === tokenData.userId);
    if (!user) {
      return res.status(401).json({ error: '用户不存在' });
    }
    
    if (prompt.userId !== user.id && user.role !== 'admin') {
      return res.status(403).json({ error: '没有权限删除此提示词' });
    }
    
    prompts.delete(id);
    
    console.log(`删除提示词: ${prompt.title} by ${user.username}`);
    
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('删除提示词失败:', error);
    res.status(500).json({ error: '删除提示词失败' });
  }
});

// 使用提示词（增加使用次数）
app.post('/api/prompts/:id/use', (req, res) => {
  try {
    const { id } = req.params;
    const prompt = prompts.get(id);
    
    if (!prompt) {
      return res.status(404).json({ error: '提示词不存在' });
    }
    
    // 增加使用次数
    prompt.usageCount += 1;
    prompt.lastUsedAt = new Date().toISOString();
    
    prompts.set(id, prompt);
    
    res.json({ success: true, prompt });
  } catch (error) {
    console.error('使用提示词失败:', error);
    res.status(500).json({ error: '使用提示词失败' });
  }
});

// 点赞提示词
app.post('/api/prompts/:id/like', (req, res) => {
  try {
    const { id } = req.params;
    const prompt = prompts.get(id);
    
    if (!prompt) {
      return res.status(404).json({ error: '提示词不存在' });
    }
    
    // 增加点赞数
    prompt.likes += 1;
    
    prompts.set(id, prompt);
    
    res.json({ success: true, prompt });
  } catch (error) {
    console.error('点赞提示词失败:', error);
    res.status(500).json({ error: '点赞提示词失败' });
  }
});

// 复制提示词到用户的库中
app.post('/api/prompts/:id/copy', (req, res) => {
  try {
    const { id } = req.params;
    const originalPrompt = prompts.get(id);
    
    if (!originalPrompt) {
      return res.status(404).json({ error: '提示词不存在' });
    }
    
    // 获取当前用户ID
    const token = req.headers.authorization?.replace('Bearer ', '');
    const tokenData = tokens.get(token);
    
    if (!tokenData) {
      return res.status(401).json({ error: '需要登录' });
    }
    
    // 创建副本
    const copiedPrompt = {
      ...originalPrompt,
      id: `prompt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: `${originalPrompt.title} (副本)`,
      userId: tokenData.userId,
      isPublic: false,
      usageCount: 0,
      likes: 0,
      createdAt: new Date().toISOString(),
      lastUsedAt: null
    };
    
    prompts.set(copiedPrompt.id, copiedPrompt);
    
    console.log(`复制提示词: ${originalPrompt.title} -> ${copiedPrompt.title} by ${tokenData.userId}`);
    
    res.json({ success: true, prompt: copiedPrompt });
  } catch (error) {
    console.error('复制提示词失败:', error);
    res.status(500).json({ error: '复制提示词失败' });
  }
});

// ==================== 管理员API ====================

// 内存中存储API配置（按功能分类）
const functionApiConfigs = new Map(); // key: functionType, value: Array<ApiConfig>
const FUNCTION_TYPES = ['image-generation', 'title-generation', 'prompt-management'];

// 初始化默认API配置
const defaultApiConfigs = [
  {
    id: 'api-img-1',
    functionType: 'image-generation',
    provider: 'Doubao',
    modelName: 'Doubao Image Pro',
    modelId: 'doubao-image-pro',
    apiKey: 'your-api-key-here',
    apiEndpoint: '',
    isActive: true,
    priority: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastTested: new Date().toISOString(),
    testStatus: 'success',
    testLatency: 120,
    testMessage: '连接成功'
  },
  {
    id: 'api-title-1',
    functionType: 'title-generation',
    provider: 'Doubao',
    modelName: 'Doubao Pro',
    modelId: 'doubao-pro',
    apiKey: 'your-api-key-here',
    apiEndpoint: '',
    isActive: true,
    priority: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastTested: new Date().toISOString(),
    testStatus: 'success',
    testLatency: 85,
    testMessage: '连接成功'
  },
  {
    id: 'api-prompt-1',
    functionType: 'prompt-management',
    provider: 'OpenAI',
    modelName: 'GPT-4o',
    modelId: 'gpt-4o',
    apiKey: 'sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    apiEndpoint: '',
    isActive: true,
    priority: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastTested: new Date().toISOString(),
    testStatus: 'success',
    testLatency: 150,
    testMessage: '连接成功'
  }
];

// 初始化API配置Map
FUNCTION_TYPES.forEach(type => functionApiConfigs.set(type, []));
defaultApiConfigs.forEach(config => {
  const configs = functionApiConfigs.get(config.functionType);
  if (configs) {
    configs.push(config);
  }
});

// 管理员权限验证中间件
function verifyAdmin(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: '需要登录' });
  }

  const tokenData = tokens.get(token);
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }

  req.tokenData = tokenData;
  next();
}

// ==================== API配置管理API ====================

// 获取所有API配置（可选按功能类型筛选）
app.get('/api/admin/api-configs', verifyAdmin, (req, res) => {
  try {
    const { functionType } = req.query;

    let result = {};

    if (functionType) {
      // 返回指定功能类型的API配置
      if (!FUNCTION_TYPES.includes(functionType)) {
        return res.status(400).json({ error: '无效的功能类型' });
      }
      result = {
        functionType,
        configs: functionApiConfigs.get(functionType) || []
      };
    } else {
      // 返回所有功能类型的API配置
      FUNCTION_TYPES.forEach(type => {
        result[type] = functionApiConfigs.get(type) || [];
      });
    }

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('获取API配置失败:', error);
    res.status(500).json({ error: '获取API配置失败' });
  }
});

// 添加API配置
app.post('/api/admin/api-configs', verifyAdmin, (req, res) => {
  try {
    const {
      functionType,
      provider,
      modelName,
      modelId,
      apiKey,
      apiEndpoint = '',
      isActive = true,
      priority = 999
    } = req.body;

    // 验证必填字段
    if (!functionType || !provider || !modelName || !modelId || !apiKey) {
      return res.status(400).json({ error: '必填字段不能为空' });
    }

    if (!FUNCTION_TYPES.includes(functionType)) {
      return res.status(400).json({ error: '无效的功能类型' });
    }

    const configs = functionApiConfigs.get(functionType);
    if (!configs) {
      return res.status(400).json({ error: '功能类型不存在' });
    }

    // 创建新配置
    const newConfig = {
      id: `api-${functionType}-${Date.now()}`,
      functionType,
      provider,
      modelName,
      modelId,
      apiKey,
      apiEndpoint,
      isActive,
      priority,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastTested: null,
      testStatus: null,
      testLatency: null,
      testMessage: null
    };

    configs.push(newConfig);
    console.log(`添加API配置: ${newConfig.modelName} (${functionType})`);

    res.json({
      success: true,
      message: 'API配置添加成功',
      config: newConfig
    });
  } catch (error) {
    console.error('添加API配置失败:', error);
    res.status(500).json({ error: '添加API配置失败' });
  }
});

// 更新API配置
app.put('/api/admin/api-configs/:id', verifyAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const {
      provider,
      modelName,
      modelId,
      apiKey,
      apiEndpoint,
      isActive,
      priority
    } = req.body;

    // 查找配置
    let foundConfig = null;
    let foundType = null;
    let foundIndex = -1;

    for (const type of FUNCTION_TYPES) {
      const configs = functionApiConfigs.get(type) || [];
      const index = configs.findIndex(c => c.id === id);
      if (index !== -1) {
        foundConfig = configs[index];
        foundType = type;
        foundIndex = index;
        break;
      }
    }

    if (!foundConfig) {
      return res.status(404).json({ error: 'API配置不存在' });
    }

    // 更新字段
    if (provider) foundConfig.provider = provider;
    if (modelName) foundConfig.modelName = modelName;
    if (modelId) foundConfig.modelId = modelId;
    if (apiKey) foundConfig.apiKey = apiKey;
    if (apiEndpoint !== undefined) foundConfig.apiEndpoint = apiEndpoint;
    if (isActive !== undefined) foundConfig.isActive = isActive;
    if (priority !== undefined) foundConfig.priority = priority;
    foundConfig.updatedAt = new Date().toISOString();

    // 更新Map中的配置
    const configs = functionApiConfigs.get(foundType);
    if (configs && foundIndex !== -1) {
      configs[foundIndex] = foundConfig;
    }

    console.log(`更新API配置: ${foundConfig.modelName} (${foundConfig.id})`);

    res.json({
      success: true,
      message: 'API配置更新成功',
      config: foundConfig
    });
  } catch (error) {
    console.error('更新API配置失败:', error);
    res.status(500).json({ error: '更新API配置失败' });
  }
});

// 删除API配置
app.delete('/api/admin/api-configs/:id', verifyAdmin, (req, res) => {
  try {
    const { id } = req.params;

    // 查找并删除配置
    let deletedConfig = null;
    let foundType = null;

    for (const type of FUNCTION_TYPES) {
      const configs = functionApiConfigs.get(type) || [];
      const index = configs.findIndex(c => c.id === id);
      if (index !== -1) {
        deletedConfig = configs[index];
        foundType = type;
        configs.splice(index, 1);
        break;
      }
    }

    if (!deletedConfig) {
      return res.status(404).json({ error: 'API配置不存在' });
    }

    console.log(`删除API配置: ${deletedConfig.modelName} (${deletedConfig.id})`);

    res.json({
      success: true,
      message: 'API配置删除成功'
    });
  } catch (error) {
    console.error('删除API配置失败:', error);
    res.status(500).json({ error: '删除API配置失败' });
  }
});

// 测试API配置
app.post('/api/admin/api-configs/:id/test', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // 查找配置
    let foundConfig = null;
    let foundType = null;
    let foundIndex = -1;

    for (const type of FUNCTION_TYPES) {
      const configs = functionApiConfigs.get(type) || [];
      const index = configs.findIndex(c => c.id === id);
      if (index !== -1) {
        foundConfig = configs[index];
        foundType = type;
        foundIndex = index;
        break;
      }
    }

    if (!foundConfig) {
      return res.status(404).json({ error: 'API配置不存在' });
    }

    // 更新测试状态为测试中
    foundConfig.testStatus = 'pending';
    const configs = functionApiConfigs.get(foundType);
    if (configs && foundIndex !== -1) {
      configs[foundIndex] = foundConfig;
    }

    // 模拟API测试（实际项目中应该真实调用API）
    // 这里使用setTimeout模拟网络请求
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

    // 模拟测试结果（80%成功率）
    const success = Math.random() > 0.2;
    const latency = Math.floor(50 + Math.random() * 300);

    foundConfig.testStatus = success ? 'success' : 'error';
    foundConfig.testLatency = latency;
    foundConfig.testMessage = success ? 'API连接成功' : 'API连接失败，请检查配置';
    foundConfig.lastTested = new Date().toISOString();

    // 更新Map中的配置
    if (configs && foundIndex !== -1) {
      configs[foundIndex] = foundConfig;
    }

    console.log(`测试API配置: ${foundConfig.modelName} - ${foundConfig.testStatus} (${latency}ms)`);

    res.json({
      success: true,
      message: 'API测试完成',
      result: {
        status: foundConfig.testStatus,
        latency: foundConfig.testLatency,
        message: foundConfig.testMessage,
        timestamp: foundConfig.lastTested
      }
    });
  } catch (error) {
    console.error('测试API配置失败:', error);
    res.status(500).json({ error: '测试API配置失败' });
  }
});

// 激活/停用API配置
app.put('/api/admin/api-configs/:id/activate', verifyAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (isActive === undefined) {
      return res.status(400).json({ error: '缺少isActive参数' });
    }

    // 查找配置
    let foundConfig = null;
    let foundType = null;
    let foundIndex = -1;

    for (const type of FUNCTION_TYPES) {
      const configs = functionApiConfigs.get(type) || [];
      const index = configs.findIndex(c => c.id === id);
      if (index !== -1) {
        foundConfig = configs[index];
        foundType = type;
        foundIndex = index;
        break;
      }
    }

    if (!foundConfig) {
      return res.status(404).json({ error: 'API配置不存在' });
    }

    // 更新激活状态
    foundConfig.isActive = isActive;
    foundConfig.updatedAt = new Date().toISOString();

    // 更新Map中的配置
    const configs = functionApiConfigs.get(foundType);
    if (configs && foundIndex !== -1) {
      configs[foundIndex] = foundConfig;
    }

    console.log(`${isActive ? '激活' : '停用'}API配置: ${foundConfig.modelName}`);

    res.json({
      success: true,
      message: isActive ? 'API配置已激活' : 'API配置已停用',
      config: foundConfig
    });
  } catch (error) {
    console.error('更新API配置状态失败:', error);
    res.status(500).json({ error: '更新API配置状态失败' });
  }
});

// ==================== 旧的API配置API（保留兼容性） ====================
// 内存中存储旧版API配置（兼容性保留）
const apiConfigs = new Map();
const oldDefaultApiConfigs = [
  {
    id: '1',
    modelId: 'gpt-4o',
    modelName: 'GPT-4o',
    provider: 'OpenAI',
    apiKey: 'sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    isActive: true,
    lastTested: new Date().toISOString(),
    testStatus: 'success'
  }
];
oldDefaultApiConfigs.forEach(config => apiConfigs.set(config.id, config));

// 内存中存储云配置
const cloudConfig = {
  providers: [
    {
      id: 'provider-1',
      name: 'OpenAI',
      status: 'active',
      config: {
        apiKey: 'sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
        baseUrl: 'https://api.openai.com/v1',
        models: ['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo']
      },
      lastTest: {
        status: 'success',
        latency: 120,
        message: '连接成功',
        timestamp: new Date().toISOString()
      }
    }
  ],
  activeProvider: 'provider-1',
  fallbackEnabled: true,
  maxRetries: 3,
  timeoutMs: 30000
};

// 内存中存储页面内容
const pageContents = [
  { id: '1', page: 'home', type: 'title', content: '欢迎来到AI电商生图平台' },
  { id: '2', page: 'home', type: 'description', content: '使用AI技术快速生成高质量电商图片' }
];

// 内存中存储标题文案配置
const titleConfig = {
  platforms: [
    { id: 'douyin', name: '抖音', color: 'bg-pink-500', icon: '🎵', isActive: true },
    { id: 'xiaohongshu', name: '小红书', color: 'bg-red-500', icon: '📝', isActive: true },
    { id: 'weibo', name: '微博', color: 'bg-blue-500', icon: '📢', isActive: true },
    { id: 'toutiao', name: '今日头条', color: 'bg-orange-500', icon: '📰', isActive: true },
    { id: 'zhihu', name: '知乎', color: 'bg-blue-600', icon: '🎯', isActive: true },
    { id: 'bilibili', name: 'B站', color: 'bg-pink-600', icon: '📺', isActive: true }
  ],
  tones: [
    { id: 'professional', label: '专业权威', icon: '👔', isActive: true },
    { id: 'casual', label: '轻松随意', icon: '😊', isActive: true },
    { id: 'humorous', label: '幽默风趣', icon: '😄', isActive: true },
    { id: 'urgent', label: '紧急限时', icon: '⏰', isActive: true },
    { id: 'inspirational', label: '励志正能量', icon: '💪', isActive: true }
  ]
};
const cloudProviders = [
  {
    id: 'provider-1',
    name: 'OpenAI',
    status: 'active',
    type: 'openai',
    config: {
      apiKey: 'sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      baseUrl: 'https://api.openai.com/v1',
      models: ['gpt-4o', 'gpt-4-turbo']
    },
    lastTest: {
      status: 'success',
      latency: 120,
      message: '连接成功',
      timestamp: new Date().toISOString()
    }
  }
];

// 获取API配置列表
app.get('/api/admin/configs', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  res.json(Array.from(apiConfigs.values()));
});

// 创建API配置
app.post('/api/admin/configs', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  const { modelId, modelName, provider, apiKey, isActive } = req.body;
  
  if (!modelId || !modelName || !apiKey) {
    return res.status(400).json({ error: '必填字段不能为空' });
  }
  
  const newConfig = {
    id: Date.now().toString(),
    modelId,
    modelName,
    provider: provider || 'OpenAI',
    apiKey,
    isActive: isActive !== undefined ? isActive : true,
    lastTested: null,
    testStatus: null
  };
  
  apiConfigs.set(newConfig.id, newConfig);
  res.json({ success: true, message: '配置创建成功', config: newConfig });
});

// 删除API配置
app.delete('/api/admin/configs/:id', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  const { id } = req.params;
  if (apiConfigs.delete(id)) {
    res.json({ success: true, message: '配置已删除' });
  } else {
    res.status(404).json({ error: '配置不存在' });
  }
});

// 获取云配置
app.get('/api/admin/cloud-config', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  res.json(cloudConfig);
});

// 更新云配置
app.put('/api/admin/cloud-config', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  Object.assign(cloudConfig, req.body);
  res.json({ success: true, message: '配置保存成功' });
});

// 获取云状态
app.get('/api/cloud-status', (req, res) => {
  res.json({ status: 'ok', providers: cloudConfig.providers });
});

// 激活云提供商
app.post('/api/admin/cloud-providers/:id/activate', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  const { id } = req.params;
  cloudConfig.activeProvider = id;
  cloudConfig.providers.forEach(p => {
    p.status = p.id === id ? 'active' : 'inactive';
  });
  
  res.json({ success: true, message: '提供商已激活' });
});

// 测试云提供商
app.post('/api/admin/cloud-providers/:id/test', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  const { id } = req.params;
  const provider = cloudConfig.providers.find(p => p.id === id);
  
  if (!provider) {
    return res.status(404).json({ error: '提供商不存在' });
  }
  
  // 模拟测试
  const latency = Math.floor(Math.random() * 200) + 50;
  provider.lastTest = {
    status: 'success',
    latency,
    message: '连接成功',
    timestamp: new Date().toISOString()
  };
  
  res.json({
    success: true,
    message: `${provider.name} 连接测试成功`,
    provider: provider.name,
    testResult: { latency, message: '连接成功' },
    timestamp: new Date().toISOString()
  });
});

// 获取页面内容
app.get('/api/admin/contents', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  const { page } = req.query;
  const filtered = page ? pageContents.filter(c => c.page === page) : pageContents;
  res.json(filtered);
});

// 更新页面内容
app.put('/api/admin/contents/:id', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  const { id } = req.params;
  const index = pageContents.findIndex(c => c.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: '内容不存在' });
  }
  
  Object.assign(pageContents[index], req.body);
  res.json({ success: true, message: '内容更新成功', content: pageContents[index] });
});

// ==================== 标题文案配置API ====================

// 获取标题文案配置（管理员）
app.get('/api/admin/title-config', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  res.json({ success: true, config: titleConfig });
});

// 更新标题文案配置（管理员）
app.put('/api/admin/title-config', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  const { platforms, tones } = req.body;
  
  if (platforms) {
    titleConfig.platforms = platforms;
  }
  
  if (tones) {
    titleConfig.tones = tones;
  }
  
  console.log('标题文案配置已更新:', titleConfig);
  
  res.json({ success: true, message: '配置更新成功', config: titleConfig });
});

// 获取标题文案配置（公开，供前端使用）
app.get('/api/title-config', (req, res) => {
  // 只返回激活的平台和风格
  const activeConfig = {
    platforms: titleConfig.platforms.filter(p => p.isActive),
    tones: titleConfig.tones.filter(t => t.isActive)
  };
  res.json({ success: true, config: activeConfig });
});

// 获取云提供商列表
app.get('/api/admin/cloud-providers', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  res.json(cloudProviders);
});

// 测试提供商
app.post('/api/admin/cloud-providers/:id/test', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  const { id } = req.params;
  const provider = cloudProviders.find(p => p.id === id);
  
  if (!provider) {
    return res.status(404).json({ error: '提供商不存在' });
  }
  
  // 模拟测试
  const latency = Math.floor(Math.random() * 200) + 50;
  provider.lastTest = {
    status: 'success',
    latency,
    message: '连接成功',
    timestamp: new Date().toISOString()
  };
  
  res.json({ success: true });
});

// 获取用户列表API（仅管理员）
app.get('/api/admin/users', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: '需要登录' });
  }
  
  const tokenData = tokens.get(token);
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  
  const userList = Array.from(users.values()).map(user => ({
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt
  }));
  
  res.json({
    success: true,
    users: userList
  });
});

// 管理员获取所有提示词（包括禁用的）
app.get('/api/admin/prompts', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: '需要登录' });
  }

  const tokenData = tokens.get(token);
  if (!tokenData || tokenData.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }

  // 返回所有提示词，包括被禁用的
  const allPrompts = Array.from(prompts.values());

  res.json({
    success: true,
    prompts: allPrompts
  });
});

// 管理员入口路由
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// 静态文件服务（为前端应用）
app.use(express.static('dist'));

// 处理SPA路由
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  
  // 所有前端路由都返回index.html，由React Router处理
  if (!req.path.includes('.')) {
    return res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  }
  
  next();
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`Test login: POST http://localhost:${PORT}/api/auth/login`);
  console.log(`Default admin: admin/admin123`);
  console.log(`Frontend: http://localhost:${PORT}/`);
  console.log(`Admin Panel: http://localhost:${PORT}/admin`);
});