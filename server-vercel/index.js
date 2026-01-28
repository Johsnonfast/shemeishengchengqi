import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// 内存存储
const users = new Map();
const tokens = new Map();
const prompts = new Map();

// 初始化管理员
users.set('admin', {
  id: 'admin-1',
  username: 'admin',
  password: 'admin123',
  email: 'admin@example.com',
  role: 'admin',
  isActive: true,
  createdAt: new Date().toISOString()
});

// 默认提示词
const defaultPrompts = [
  { id: 'p1', title: '电子产品电商图片生成', content: '如何为电子产品创建吸引人的电商图片，突出产品特点和科技感', category: 'product', tags: ['电子产品', '电商', '图片'], userId: null, isPublic: true, usageCount: 0, likes: 5, isActive: true, createdAt: new Date().toISOString() },
  { id: 'p2', title: '服装社媒推广文案', content: '生成适合Instagram展示的服装产品推广文案，突出时尚元素和穿搭灵感', category: 'platform', tags: ['服装', '社媒', 'Instagram', '文案'], userId: null, isPublic: true, usageCount: 0, likes: 8, isActive: true, createdAt: new Date().toISOString() },
  { id: 'p3', title: '节日促销活动设计', content: '节日促销活动的视觉设计建议，包括色彩搭配、元素选择和情感营造', category: 'seasonal', tags: ['节日', '促销', '设计', '视觉'], userId: null, isPublic: true, usageCount: 0, likes: 6, isActive: true, createdAt: new Date().toISOString() },
  { id: 'p4', title: '产品转化率优化', content: '如何优化产品描述以提高转化率，包括卖点提炼、文案结构和信任建立', category: 'strategy', tags: ['转化率', '产品描述', '文案'], userId: null, isPublic: true, usageCount: 0, likes: 10, isActive: true, createdAt: new Date().toISOString() },
  { id: 'p5', title: 'TikTok短视频展示', content: 'TikTok短视频产品展示技巧，包括节奏把控、视觉效果和互动设计', category: 'platform', tags: ['TikTok', '短视频', '展示', '互动'], userId: null, isPublic: true, usageCount: 0, likes: 7, isActive: true, createdAt: new Date().toISOString() },
];

defaultPrompts.forEach(p => prompts.set(p.id, p));

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 认证
app.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: '所有字段不能为空' });
  }
  if (users.has(username)) {
    return res.status(400).json({ error: '用户名已存在' });
  }
  const newUser = {
    id: 'user-' + Date.now(),
    username, email, password,
    role: 'user', isActive: true, createdAt: new Date().toISOString()
  };
  users.set(username, newUser);
  res.json({ success: true, user: { id: newUser.id, username, email, role: 'user' } });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.get(username);
  if (!user || user.password !== password) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }
  const token = 'token-' + Date.now();
  tokens.set(token, { userId: user.id, username: user.username, role: user.role });
  res.json({ success: true, user: { id: user.id, username: user.username, role: user.role }, token });
});

app.get('/api/auth/verify', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const tokenData = tokens.get(token);
  if (!tokenData) return res.status(401).json({ error: '无效令牌' });
  res.json({ success: true, user: { id: tokenData.userId, username: tokenData.username, role: tokenData.role } });
});

app.post('/api/auth/logout', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token) tokens.delete(token);
  res.json({ success: true });
});

// 提示词
app.get('/api/prompts', (req, res) => {
  const allPrompts = Array.from(prompts.values()).filter(p => p.isActive);
  res.json({ success: true, prompts: allPrompts, total: allPrompts.length });
});

app.get('/api/prompts/popular', (req, res) => {
  const popular = Array.from(prompts.values()).filter(p => p.isActive && p.isPublic).sort((a, b) => b.usageCount - a.usageCount).slice(0, 10);
  res.json({ success: true, prompts: popular });
});

app.get('/api/prompts/:id', (req, res) => {
  const prompt = prompts.get(req.params.id);
  if (!prompt) return res.status(404).json({ error: '提示词不存在' });
  res.json({ success: true, prompt });
});

app.post('/api/prompts', (req, res) => {
  const { title, content, category, tags = [], isPublic = false } = req.body;
  if (!title || !content || !category) {
    return res.status(400).json({ error: '标题、内容和分类不能为空' });
  }
  const newPrompt = {
    id: 'p-' + Date.now(), title, content, category, tags,
    userId: null, isPublic, usageCount: 0, likes: 0, isActive: true,
    createdAt: new Date().toISOString()
  };
  prompts.set(newPrompt.id, newPrompt);
  res.json({ success: true, prompt: newPrompt });
});

app.post('/api/prompts/:id/use', (req, res) => {
  const prompt = prompts.get(req.params.id);
  if (!prompt) return res.status(404).json({ error: '提示词不存在' });
  prompt.usageCount = (prompt.usageCount || 0) + 1;
  prompts.set(req.params.id, prompt);
  res.json({ success: true, prompt });
});

app.post('/api/prompts/:id/like', (req, res) => {
  const prompt = prompts.get(req.params.id);
  if (!prompt) return res.status(404).json({ error: '提示词不存在' });
  prompt.likes = (prompt.likes || 0) + 1;
  prompts.set(req.params.id, prompt);
  res.json({ success: true, prompt });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
