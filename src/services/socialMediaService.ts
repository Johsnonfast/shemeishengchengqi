import { generateContentEnhanced } from './enhancedAIService';

// 社媒标题文案类型定义
export interface SocialMediaTitle {
  id: string;
  platform: 'douyin' | 'xiaohongshu' | 'weibo' | 'toutiao' | 'zhihu' | 'bilibili';
  title: string;
  hashtags: string[];
  description: string;
  engagementScore: number;
  createdAt: Date;
}

export interface BatchGenerateRequest {
  product: string;
  targetAudience: string;
  keyFeatures: string[];
  platforms: ('douyin' | 'xiaohongshu' | 'weibo' | 'toutiao' | 'zhihu' | 'bilibili')[];
  quantity: number;
  tone: 'professional' | 'casual' | 'humorous' | 'urgent' | 'inspirational';
}

export interface SocialMediaContent {
  platform: string;
  title: string;
  content: string;
  hashtags: string[];
  emoji: string[];
}

// 平台特定规则
const PLATFORM_RULES = {
  douyin: {
    maxLength: 100,
    hashtagCount: { min: 3, max: 8 },
    emojiCount: { min: 2, max: 6 },
    toneKeywords: ['爆款', '必看', '推荐', '实用', '福利'],
    popularHashtags: ['#好物推荐', '#生活好物', '#种草', '#必买清单', '#好物分享']
  },
  xiaohongshu: {
    maxLength: 80,
    hashtagCount: { min: 5, max: 12 },
    emojiCount: { min: 3, max: 8 },
    toneKeywords: ['分享', '测评', '攻略', '亲测', '真实'],
    popularHashtags: ['#好物分享', '#真实测评', '#生活攻略', '#种草笔记', '#生活方式']
  },
  weibo: {
    maxLength: 140,
    hashtagCount: { min: 2, max: 5 },
    emojiCount: { min: 1, max: 4 },
    toneKeywords: ['热点', '关注', '话题', '新闻', '讨论'],
    popularHashtags: ['#今日话题', '#热门推荐', '#关注', '#分享', '#讨论']
  },
  toutiao: {
    maxLength: 60,
    hashtagCount: { min: 1, max: 3 },
    emojiCount: { min: 0, max: 2 },
    toneKeywords: ['资讯', '热点', '独家', '深度', '分析'],
    popularHashtags: ['#今日头条', '#热点资讯', '#深度分析', '#独家报道']
  },
  zhihu: {
    maxLength: 120,
    hashtagCount: { min: 0, max: 2 },
    emojiCount: { min: 0, max: 1 },
    toneKeywords: ['讨论', '分析', '专业', '深度', '观点'],
    popularHashtags: []
  },
  bilibili: {
    maxLength: 80,
    hashtagCount: { min: 3, max: 6 },
    emojiCount: { min: 2, max: 5 },
    toneKeywords: ['视频', '干货', '教程', '分享', '推荐'],
    popularHashtags: ['#视频分享', '#干货教程', '#UP主推荐', '#内容创作']
  }
};

// 生成单个平台的社媒文案
async function generateForPlatform(
  request: BatchGenerateRequest,
  platform: keyof typeof PLATFORM_RULES
): Promise<SocialMediaContent[]> {
  const rules = PLATFORM_RULES[platform];
  const results: SocialMediaContent[] = [];

  for (let i = 0; i < request.quantity; i++) {
    const prompt = buildPromptForPlatform(request, platform, i);
    
    try {
      const response = await generateContentEnhanced({
        modelId: 'gpt-4o',
        apiKey: 'default',
        prompt,
        styles: ['minimal']
      }, {
        maxTokens: 500,
        temperature: 0.8
      });

      const content = parseGeneratedContent(response.success ? ((response as any).text || '') : '', platform, rules);
      results.push(content);
    } catch (error) {
      console.error(`生成 ${platform} 平台文案失败:`, error);
      // 使用备选方案生成
      const fallbackContent = generateFallbackContent(request, platform, rules);
      results.push(fallbackContent);
    }
  }

  return results;
}

// 构建平台特定的提示词
function buildPromptForPlatform(
  request: BatchGenerateRequest,
  platform: keyof typeof PLATFORM_RULES,
  index: number
): string {
  const rules = PLATFORM_RULES[platform];
  const toneMap = {
    professional: '专业、权威',
    casual: '轻松、随意',
    humorous: '幽默、风趣',
    urgent: '紧急、限时',
    inspirational: '励志、正能量'
  };

  const platformNames = {
    douyin: '抖音',
    xiaohongshu: '小红书',
    weibo: '微博',
    toutiao: '今日头条',
    zhihu: '知乎',
    bilibili: 'B站'
  };

  return `作为${platformNames[platform]}内容营销专家，请为以下产品生成一个${toneMap[request.tone]}的推广标题和文案：

产品信息：
- 产品名称：${request.product}
- 目标用户：${request.targetAudience}
- 核心特点：${request.keyFeatures.join('、')}

平台要求：
- 标题长度：${rules.maxLength}字以内
- Hashtag数量：${rules.hashtagCount.min}-${rules.hashtagCount.max}个
- Emoji数量：${rules.emojiCount.min}-${rules.emojiCount.max}个
- 风格关键词：${rules.toneKeywords.join('、')}
- 推荐Hashtag：${rules.popularHashtags.join('、')}

请严格按照以下JSON格式返回，不要添加任何其他文字：
{
  "title": "吸引人的标题",
  "content": "主要内容文案",
  "hashtags": ["#标签1", "#标签2", "#标签3"],
  "emoji": ["😊", "🔥", "✨"]
}

请确保内容符合${platformNames[platform]}平台的风格和用户习惯。`;
}

// 解析生成的内容
function parseGeneratedContent(
  response: string,
  platform: string,
  rules: any
): SocialMediaContent {
  try {
    // 尝试解析JSON
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return validateAndCleanContent(parsed, platform, rules);
    }
  } catch (error) {
    console.error('解析生成内容失败:', error);
  }

  // 如果解析失败，生成基础内容
  return {
    platform,
    title: `🔥 ${platform}爆款推荐`,
    content: '优质内容，值得分享！',
    hashtags: rules.popularHashtags.slice(0, 3),
    emoji: ['🔥', '✨', '👍']
  };
}

// 验证和清理内容
function validateAndCleanContent(
  content: any,
  platform: string,
  rules: any
): SocialMediaContent {
  const cleaned: SocialMediaContent = {
    platform,
    title: String(content.title || '').substring(0, rules.maxLength),
    content: String(content.content || ''),
    hashtags: Array.isArray(content.hashtags) 
      ? content.hashtags.filter(h => h.startsWith('#')).slice(0, rules.hashtagCount.max)
      : rules.popularHashtags.slice(0, 3),
    emoji: Array.isArray(content.emoji)
      ? content.emoji.slice(0, rules.emojiCount.max)
      : ['🔥', '✨']
  };

  // 确保至少有最少的hashtag数量
  while (cleaned.hashtags.length < rules.hashtagCount.min) {
    const remainingTags = rules.popularHashtags.filter(
      tag => !cleaned.hashtags.includes(tag)
    );
    if (remainingTags.length === 0) break;
    cleaned.hashtags.push(remainingTags[0]);
  }

  return cleaned;
}

// 生成备选内容（当AI生成失败时使用）
function generateFallbackContent(
  request: BatchGenerateRequest,
  platform: keyof typeof PLATFORM_RULES,
  rules: any
): SocialMediaContent {
  const templates = {
    douyin: [
      `🔥 ${request.product}真的太绝了！${request.keyFeatures[0]}让你爱不释手`,
      `💯 必买清单${request.product}！${request.targetAudience}都在用`,
      `✨ ${request.product}测评！${request.keyFeatures[0]}值得入手吗？`
    ],
    xiaohongshu: [
      `📝 亲测分享${request.product}！${request.keyFeatures[0]}真的很香`,
      `💖 ${request.product}测评报告！${request.targetAudience}必看`,
      `🌟 ${request.product}使用心得！${request.keyFeatures[0]}超预期`
    ],
    weibo: [
      `🔥 热门推荐：${request.product}！${request.keyFeatures[0]}值得关注`,
      `📢 ${request.product}新品体验！${request.targetAudience}的绝佳选择`,
      `💡 分享：${request.product}的${request.keyFeatures[0]}让人惊艳`
    ],
    toutiao: [
      `${request.product}评测：${request.keyFeatures[0]}带来惊喜`,
      `深度分析${request.product}，${request.targetAudience}应该了解`,
      `${request.product}值不值得买？${request.keyFeatures[0]}告诉你答案`
    ],
    zhihu: [
      `${request.product}的${request.keyFeatures[0]}到底如何？深度分析`,
      `如何选择合适的${request.product}？${request.targetAudience}指南`,
      `${request.product}测评报告：${request.keyFeatures[0]}表现分析`
    ],
    bilibili: [
      `📸 ${request.product}开箱测评！${request.keyFeatures[0]}值得买吗？`,
      `💰 ${request.product}值不值？${request.targetAudience}必看测评`,
      `🎯 ${request.product}深度体验！${request.keyFeatures[0]}怎么样？`
    ]
  };

  const templateIndex = Math.floor(Math.random() * templates[platform].length);
  
  return {
    platform,
    title: templates[platform][templateIndex],
    content: `${request.product}是${request.targetAudience}的优质选择，具有${request.keyFeatures.join('、')}等优点。`,
    hashtags: rules.popularHashtags.slice(0, rules.hashtagCount.min),
    emoji: ['🔥', '✨', '👍'].slice(0, rules.emojiCount.max)
  };
}

// 批量生成社媒标题文案
export async function batchGenerateSocialMediaTitles(
  request: BatchGenerateRequest
): Promise<{ [platform: string]: SocialMediaContent[] }> {
  const results: { [platform: string]: SocialMediaContent[] } = {};

  // 并发生成各平台内容
  const promises = request.platforms.map(async (platform) => {
    try {
      const platformResults = await generateForPlatform(request, platform);
      results[platform] = platformResults;
    } catch (error) {
      console.error(`生成 ${platform} 平台内容失败:`, error);
      results[platform] = [];
    }
  });

  await Promise.all(promises);
  return results;
}

// 计算内容吸引力评分
export function calculateEngagementScore(content: SocialMediaContent): number {
  let score = 50; // 基础分

  // 标题长度优化加分
  const rules = PLATFORM_RULES[content.platform as keyof typeof PLATFORM_RULES];
  if (content.title.length >= rules.maxLength * 0.6 && content.title.length <= rules.maxLength * 0.9) {
    score += 10;
  }

  // Hashtag数量优化加分
  if (content.hashtags.length >= rules.hashtagCount.min && content.hashtags.length <= rules.hashtagCount.max) {
    score += 10;
  }

  // Emoji使用加分
  if (content.emoji.length >= rules.emojiCount.min && content.emoji.length <= rules.emojiCount.max) {
    score += 10;
  }

  // 关键词使用加分
  const titleLower = content.title.toLowerCase();
  const keywordCount = rules.toneKeywords.filter(keyword => 
    titleLower.includes(keyword.toLowerCase())
  ).length;
  score += keywordCount * 5;

  // 热门Hashtag使用加分
  const popularTagCount = content.hashtags.filter(tag => 
    rules.popularHashtags.includes(tag)
  ).length;
  score += popularTagCount * 3;

  return Math.min(100, Math.max(0, score));
}

// 导出内容为JSON
export function exportToJSON(contents: { [platform: string]: SocialMediaContent[] }): string {
  return JSON.stringify(contents, null, 2);
}

// 导出内容为CSV
export function exportToCSV(contents: { [platform: string]: SocialMediaContent[] }): string {
  const rows = ['平台,标题,内容,标签,Emoji,吸引力评分'];
  
  Object.entries(contents).forEach(([platform, platformContents]) => {
    platformContents.forEach(content => {
      const score = calculateEngagementScore(content);
      const row = [
        platform,
        `"${content.title.replace(/"/g, '""')}"`,
        `"${content.content.replace(/"/g, '""')}"`,
        `"${content.hashtags.join(', ')}"`,
        `"${content.emoji.join(', ')}"`,
        score.toString()
      ];
      rows.push(row.join(','));
    });
  });

  return rows.join('\n');
}