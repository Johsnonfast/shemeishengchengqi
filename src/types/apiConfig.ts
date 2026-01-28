// API配置类型定义

export type ApiFunctionType = 'image-generation' | 'title-generation' | 'prompt-management';

// 模型模式类型
export type ModelMode = 'text-generation' | 'image-generation' | 'multimodal' | 'embedding' | 'chat' | 'completion';

export type ApiProvider =
  // 国外主流
  | 'OpenAI'
  | 'Anthropic'
  | 'Google'
  | 'Microsoft'
  | 'Meta'
  | 'Mistral'
  | 'Cohere'
  | 'HuggingFace'
  | 'Stability'
  | 'Replicate'
  | 'TogetherAI'
  | 'Perplexity'
  | 'Groq'
  | 'DeepSeek'
  | 'xAI'
  | 'Midjourney'
  // 国内主流
  | 'Doubao'
  | 'Baidu'
  | 'Aliyun'
  | 'Tencent'
  | 'iFlytek'
  | 'Zhipu'
  | 'Moonshot'
  | 'Baichuan'
  | 'Lingyi'
  | '360'
  | 'SenseTime'
  | 'Minimax'
  // 自定义
  | 'Custom';

// 供应商配置信息
export interface ProviderConfig {
  id: ApiProvider;
  name: string;
  displayName: string;
  category: 'international' | 'domestic' | 'custom';
  website?: string;
  defaultEndpoint?: string;
  models: { label: string; id: string }[];
  isEditable: boolean; // 是否允许编辑
}

export type ApiTestStatus = 'success' | 'error' | 'pending' | null;

export interface ApiConfig {
  id: string;
  functionType: ApiFunctionType; // 功能类型：图片生成、标题生成、提示词管理
  provider: ApiProvider; // 提供商
  modelName: string; // 模型名称
  modelId: string; // 模型ID
  modelMode?: ModelMode; // 模型模式：文本生成、图像生成、多模态等
  apiKey: string; // API密钥
  apiEndpoint?: string; // API端点（自定义时使用）
  isActive: boolean; // 是否激活
  priority: number; // 优先级，数字越小优先级越高
  createdAt: string; // 创建时间
  updatedAt: string; // 更新时间
  lastTested: string | null; // 最后测试时间
  testStatus: ApiTestStatus; // 测试状态
  testLatency?: number; // 测试延迟（毫秒）
  testMessage?: string; // 测试消息
}

// API配置创建/更新请求
export interface ApiConfigRequest {
  functionType: ApiFunctionType;
  provider: ApiProvider;
  modelName: string;
  modelId: string;
  modelMode?: ModelMode;
  apiKey: string;
  apiEndpoint?: string;
  isActive?: boolean;
  priority?: number;
}

// API测试结果
export interface ApiTestResult {
  success: boolean;
  status: ApiTestStatus;
  latency: number;
  message: string;
  timestamp: string;
}

// 功能类型的显示信息
export const FUNCTION_TYPE_INFO: Record<ApiFunctionType, { label: string; description: string; icon: string; color: string }> = {
  'image-generation': {
    label: '图片创作',
    description: '首页图片生成功能使用的API接口',
    icon: '🎨',
    color: 'bg-purple-500'
  },
  'title-generation': {
    label: '标题文案',
    description: '批量标题文案生成功能使用的API接口',
    icon: '✍️',
    color: 'bg-blue-500'
  },
  'prompt-management': {
    label: '提示词管理',
    description: '提示词库优化和管理功能使用的API接口',
    icon: '💡',
    color: 'bg-green-500'
  }
};

// 模型模式信息
export const MODEL_MODE_INFO: Record<ModelMode, { label: string; description: string; icon: string; color: string }> = {
  'text-generation': {
    label: '文本生成',
    description: '文本生成和补全',
    icon: '📝',
    color: 'bg-blue-500'
  },
  'image-generation': {
    label: '图像生成',
    description: '图像和视觉内容生成',
    icon: '🎨',
    color: 'bg-purple-500'
  },
  'multimodal': {
    label: '多模态',
    description: '支持文本、图像等多种输入输出',
    icon: '🌐',
    color: 'bg-green-500'
  },
  'embedding': {
    label: '嵌入',
    description: '文本向量化嵌入',
    icon: '🔢',
    color: 'bg-yellow-500'
  },
  'chat': {
    label: '对话',
    description: '多轮对话和聊天',
    icon: '💬',
    color: 'bg-orange-500'
  },
  'completion': {
    label: '补全',
    description: '文本补全和续写',
    icon: '✍️',
    color: 'bg-cyan-500'
  }
};

// 提供商的预设模型
export const PROVIDER_MODELS: Record<ApiProvider, { label: string; id: string; mode: ModelMode }[]> = {
  // 国外主流
  'OpenAI': [
    // GPT系列（最新）
    { label: 'GPT-4o (2024-11-20)', id: 'gpt-4o-2024-11-20', mode: 'chat' },
    { label: 'GPT-4o', id: 'gpt-4o', mode: 'chat' },
    { label: 'GPT-4o Mini', id: 'gpt-4o-mini', mode: 'chat' },
    { label: 'GPT-4 Turbo (2024-04-09)', id: 'gpt-4-turbo-2024-04-09', mode: 'chat' },
    { label: 'GPT-4 Turbo', id: 'gpt-4-turbo-preview', mode: 'chat' },
    { label: 'GPT-4', id: 'gpt-4', mode: 'chat' },
    { label: 'GPT-4 32K', id: 'gpt-4-32k', mode: 'chat' },
    { label: 'GPT-3.5 Turbo', id: 'gpt-3.5-turbo', mode: 'chat' },
    { label: 'GPT-3.5 Turbo 16K', id: 'gpt-3.5-turbo-16k', mode: 'chat' },
    // 图像生成
    { label: 'DALL-E 3', id: 'dall-e-3', mode: 'image-generation' },
    { label: 'DALL-E 2', id: 'dall-e-2', mode: 'image-generation' },
    // 嵌入模型
    { label: 'text-embedding-3-large', id: 'text-embedding-3-large', mode: 'embedding' },
    { label: 'text-embedding-3-small', id: 'text-embedding-3-small', mode: 'embedding' },
    { label: 'text-embedding-ada-002', id: 'text-embedding-ada-002', mode: 'embedding' }
  ],
  'Anthropic': [
    // Claude 3.5 系列（最新）
    { label: 'Claude 3.5 Sonnet (20241022)', id: 'claude-3-5-sonnet-20241022', mode: 'chat' },
    { label: 'Claude 3.5 Sonnet', id: 'claude-3-5-sonnet', mode: 'chat' },
    { label: 'Claude 3.5 Haiku', id: 'claude-3-5-haiku', mode: 'chat' },
    // Claude 3 系列
    { label: 'Claude 3 Opus', id: 'claude-3-opus-20240229', mode: 'chat' },
    { label: 'Claude 3 Sonnet', id: 'claude-3-sonnet-20240229', mode: 'chat' },
    { label: 'Claude 3 Haiku', id: 'claude-3-haiku-20240307', mode: 'chat' },
    // Claude 2 系列
    { label: 'Claude 2.1', id: 'claude-2.1', mode: 'chat' },
    { label: 'Claude 2', id: 'claude-2', mode: 'chat' }
  ],
  'Google': [
    // Gemini 2.0 系列（最新）
    { label: 'Gemini 2.0 Flash Thinking', id: 'gemini-2.0-flash-thinking-exp', mode: 'chat' },
    { label: 'Gemini 2.0 Flash', id: 'gemini-2.0-flash-exp', mode: 'chat' },
    // Gemini 1.5 系列
    { label: 'Gemini 1.5 Pro', id: 'gemini-1.5-pro', mode: 'multimodal' },
    { label: 'Gemini 1.5 Flash', id: 'gemini-1.5-flash', mode: 'multimodal' },
    { label: 'Gemini 1.5 Pro 002', id: 'gemini-1.5-pro-002', mode: 'multimodal' },
    { label: 'Gemini 1.5 Flash 002', id: 'gemini-1.5-flash-002', mode: 'multimodal' },
    // Gemini 1.0 系列
    { label: 'Gemini Pro', id: 'gemini-pro', mode: 'chat' },
    { label: 'Gemini Pro Vision', id: 'gemini-pro-vision', mode: 'multimodal' },
    // 图像生成
    { label: 'Imagen 3', id: 'imagen-3.0-generate-001', mode: 'image-generation' },
    { label: 'Imagen 2', id: 'imagen-2', mode: 'image-generation' }
  ],
  'Microsoft': [
    { label: 'GPT-4o (Azure)', id: 'gpt-4o', mode: 'chat' },
    { label: 'GPT-4 Turbo (Azure)', id: 'gpt-4-turbo', mode: 'chat' },
    { label: 'GPT-4 (Azure)', id: 'gpt-4', mode: 'chat' },
    { label: 'GPT-3.5 Turbo (Azure)', id: 'gpt-35-turbo', mode: 'chat' },
    { label: 'DALL-E 3 (Azure)', id: 'dall-e-3', mode: 'image-generation' }
  ],
  'Meta': [
    // Llama 3.2 系列（最新）
    { label: 'Llama 3.2 90B Vision', id: 'llama-3.2-90b-vision', mode: 'multimodal' },
    { label: 'Llama 3.2 11B Vision', id: 'llama-3.2-11b-vision', mode: 'multimodal' },
    { label: 'Llama 3.2 3B', id: 'llama-3.2-3b', mode: 'chat' },
    { label: 'Llama 3.2 1B', id: 'llama-3.2-1b', mode: 'chat' },
    // Llama 3.1 系列
    { label: 'Llama 3.1 405B', id: 'llama-3.1-405b', mode: 'chat' },
    { label: 'Llama 3.1 70B', id: 'llama-3.1-70b', mode: 'chat' },
    { label: 'Llama 3.1 8B', id: 'llama-3.1-8b', mode: 'chat' },
    // Llama 3 系列
    { label: 'Llama 3 70B', id: 'llama-3-70b', mode: 'chat' },
    { label: 'Llama 3 8B', id: 'llama-3-8b', mode: 'chat' },
    // Llama 2 系列
    { label: 'Llama 2 70B', id: 'llama-2-70b', mode: 'chat' },
    { label: 'Llama 2 13B', id: 'llama-2-13b', mode: 'chat' }
  ],
  'Mistral': [
    // 最新模型
    { label: 'Mistral Large', id: 'mistral-large-latest', mode: 'chat' },
    { label: 'Mistral Large 2', id: 'mistral-large-2411', mode: 'chat' },
    { label: 'Mistral Large 2', id: 'mistral-large-2407', mode: 'chat' },
    { label: 'Mistral NeMo', id: 'open-mistral-nemo', mode: 'chat' },
    { label: 'Mistral 7B', id: 'open-mistral-7b', mode: 'chat' },
    { label: 'Mixtral 8x22B', id: 'mixtral-8x22b', mode: 'chat' },
    { label: 'Mixtral 8x7B', id: 'mixtral-8x7b', mode: 'chat' },
    { label: 'Mixtral 8x7B v0.1', id: 'mixtral-8x7b-32768', mode: 'chat' },
    // 编码模型
    { label: 'Codestral', id: 'codestral-latest', mode: 'chat' },
    { label: 'Codestral', id: 'codestral-2405', mode: 'chat' },
    // 图像模型
    { label: 'Pixtral 12B', id: 'pixtral-12b-2409', mode: 'multimodal' },
    { label: 'Pixtral Large', id: 'pixtral-large-2411', mode: 'multimodal' }
  ],
  'Cohere': [
    // Command 系列
    { label: 'Command R+', id: 'command-r-plus-08-2024', mode: 'chat' },
    { label: 'Command R7B', id: 'command-r7b-12-2024', mode: 'chat' },
    { label: 'Command R', id: 'command-r-08-2024', mode: 'chat' },
    { label: 'Command', id: 'command', mode: 'chat' },
    { label: 'Command Light', id: 'command-light', mode: 'chat' },
    // 嵌入模型
    { label: 'Embed v4', id: 'embed-english-v4.0', mode: 'embedding' },
    { label: 'Embed v3', id: 'embed-english-v3.0', mode: 'embedding' },
    { label: 'Embed Multilingual v3', id: 'embed-multilingual-v3.0', mode: 'embedding' }
  ],
  'HuggingFace': [
    { label: 'Inference API', id: 'inference-api', mode: 'chat' },
    { label: 'Serverless', id: 'serverless', mode: 'chat' },
    { label: 'Text Generation Inference', id: 'tgi', mode: 'chat' }
  ],
  'Stability': [
    { label: 'Stable Diffusion 3.5 Large', id: 'sd3.5-large', mode: 'image-generation' },
    { label: 'Stable Diffusion 3', id: 'sd3', mode: 'image-generation' },
    { label: 'Stable Diffusion XL 1.0', id: 'stable-diffusion-xl-1024-v1-0', mode: 'image-generation' },
    { label: 'Stable Diffusion XL 0.9', id: 'stable-diffusion-xl-1024-v0-9', mode: 'image-generation' },
    { label: 'Stable Diffusion v2.1', id: 'stable-diffusion-v2-1', mode: 'image-generation' },
    { label: 'Stable Diffusion v1.5', id: 'stable-diffusion-v1-5', mode: 'image-generation' },
    { label: 'Stable Cascade', id: 'stable-cascade', mode: 'image-generation' }
  ],
  'Replicate': [
    { label: 'Flux Pro', id: 'black-forest-labs/flux-pro', mode: 'image-generation' },
    { label: 'Flux Dev', id: 'black-forest-labs/flux-dev', mode: 'image-generation' },
    { label: 'Flux Schnell', id: 'black-forest-labs/flux-schnell', mode: 'image-generation' },
    { label: 'SDXL Lightning', id: 'bytepanda/sdxl-lightning', mode: 'image-generation' },
    { label: 'SDXL 1.0', id: 'stability-ai/sdxl', mode: 'image-generation' }
  ],
  'TogetherAI': [
    { label: 'Llama 3.3 70B', id: 'meta-llama/Llama-3.3-70B-Instruct-Turbo', mode: 'chat' },
    { label: 'Llama 3.1 70B', id: 'meta-llama/Llama-3.1-70B-Instruct-Turbo', mode: 'chat' },
    { label: 'Mixtral 8x22B', id: 'mistralai/Mixtral-8x22B-Instruct-v0.1', mode: 'chat' },
    { label: 'Mixtral 8x7B', id: 'mistralai/Mixtral-8x7B-Instruct-v0.1', mode: 'chat' },
    { label: 'Flux Dev', id: 'black-forest-labs/FLUX.1-dev', mode: 'image-generation' }
  ],
  'Perplexity': [
    { label: 'sonar-pro', id: 'sonar-pro', mode: 'chat' },
    { label: 'sonar', id: 'sonar', mode: 'chat' },
    { label: 'pplx-70b-online', id: 'pplx-70b-online', mode: 'chat' },
    { label: 'pplx-7b-online', id: 'pplx-7b-online', mode: 'chat' },
    { label: 'llama-3.1-sonar-small-128k-online', id: 'llama-3.1-sonar-small-128k-online', mode: 'chat' }
  ],
  'Groq': [
    { label: 'Llama 3.3 70B', id: 'llama-3.3-70b-versatile', mode: 'chat' },
    { label: 'Llama 3.2 90B Vision', id: 'llama-3.2-90b-vision-preview', mode: 'multimodal' },
    { label: 'Llama 3.2 11B Vision', id: 'llama-3.2-11b-vision-preview', mode: 'multimodal' },
    { label: 'Llama 3.1 70B', id: 'llama-3.1-70b-versatile', mode: 'chat' },
    { label: 'Mixtral 8x7B', id: 'mixtral-8x7b-32768', mode: 'chat' },
    { label: 'Gemma2 9B', id: 'gemma2-9b-it', mode: 'chat' }
  ],
  'DeepSeek': [
    { label: 'DeepSeek V3', id: 'deepseek-chat', mode: 'chat' },
    { label: 'DeepSeek R1', id: 'deepseek-reasoner', mode: 'chat' },
    { label: 'DeepSeek Coder V2', id: 'deepseek-coder', mode: 'chat' }
  ],
  'xAI': [
    { label: 'Grok 2', id: 'grok-beta', mode: 'chat' },
    { label: 'Grok 1.5 Vision', id: 'grok-vision-beta', mode: 'multimodal' }
  ],
  'Midjourney': [
    { label: 'Midjourney V6.1', id: 'midjourney-v6.1', mode: 'image-generation' },
    { label: 'Midjourney V6', id: 'midjourney-v6', mode: 'image-generation' },
    { label: 'Midjourney Niji 6', id: 'midjourney-niji-v6', mode: 'image-generation' }
  ],

  // 国内主流
  'Doubao': [
    { label: 'Doubao Pro 256K', id: 'ep-20250121163105-lh292', mode: 'chat' },
    { label: 'Doubao Pro 128K', id: 'doubao-pro-128k', mode: 'chat' },
    { label: 'Doubao Pro 32K', id: 'doubao-pro-32k', mode: 'chat' },
    { label: 'Doubao Lite 32K', id: 'doubao-lite-32k', mode: 'chat' },
    { label: 'Doubao Pro-4K', id: 'doubao-pro-4k', mode: 'chat' },
    { label: 'Doubao Character', id: 'doubao-character', mode: 'chat' },
    { label: 'Doubao Image', id: 'doubao-image', mode: 'image-generation' }
  ],
  'Baidu': [
    { label: 'ERNIE 4.0 Turbo', id: 'ernie-4.0-turbo-8k', mode: 'chat' },
    { label: 'ERNIE 4.0', id: 'ernie-4.0-8k', mode: 'chat' },
    { label: 'ERNIE 3.5', id: 'ernie-3.5-8k', mode: 'chat' },
    { label: 'ERNIE Speed', id: 'ernie-speed-128k', mode: 'chat' },
    { label: 'ERNIE Lite', id: 'ernie-lite-8k', mode: 'chat' },
    { label: 'ERNIE Tiny', id: 'ernie-tiny-8k', mode: 'chat' },
    { label: 'ERNIE-VILG 3.5', id: 'ernie-vilg-3.5', mode: 'image-generation' },
    { label: 'ERNIE-VILG 2.0', id: 'ernie-vilg-v2', mode: 'image-generation' }
  ],
  'Aliyun': [
    // 通义千问系列
    { label: 'Qwen 2.5 Coder 32B', id: 'qwen-coder-plus', mode: 'chat' },
    { label: 'Qwen 2.5 Turbo', id: 'qwen-plus-latest', mode: 'chat' },
    { label: 'Qwen 2.5 Max', id: 'qwen-max-latest', mode: 'chat' },
    { label: 'Qwen 2.5 72B', id: 'qwen-72b-chat', mode: 'chat' },
    { label: 'Qwen 2.5 14B', id: 'qwen-plus', mode: 'chat' },
    { label: 'Qwen 2.5 7B', id: 'qwen-turbo', mode: 'chat' },
    { label: 'Qwen 1.5 110B', id: 'qwen-max', mode: 'chat' },
    // 视觉模型
    { label: 'Qwen 2.5 VL', id: 'qwen-vl-max-latest', mode: 'multimodal' },
    { label: 'Qwen 2.5 VL Plus', id: 'qwen-vl-plus-latest', mode: 'multimodal' },
    { label: 'Qwen 2.5 VL Turbo', id: 'qwen-vl-turbo', mode: 'multimodal' },
    // 图像生成
    { label: 'Wanxiang 3.0', id: 'wanx-v1', mode: 'image-generation' },
    { label: 'Wanxiang 2.1', id: 'wanx-v2', mode: 'image-generation' }
  ],
  'Tencent': [
    { label: '混元 Turbo', id: 'hunyuan-turbo', mode: 'chat' },
    { label: '混元 Pro', id: 'hunyuan-pro', mode: 'chat' },
    { label: '混元 Standard', id: 'hunyuan-standard', mode: 'chat' },
    { label: '混元 Lite', id: 'hunyuan-lite', mode: 'chat' },
    { label: '混元 Role', id: 'hunyuan-role', mode: 'chat' },
    { label: '混元 Vision', id: 'hunyuan-vision', mode: 'multimodal' },
    { label: '混元图像', id: 'hunyuan-image', mode: 'image-generation' }
  ],
  'iFlytek': [
    { label: '讯飞星火 4.0 Turbo', id: 'spark-4.0-ultra', mode: 'chat' },
    { label: '讯飞星火 4.0', id: 'spark-4.0', mode: 'chat' },
    { label: '讯飞星火 3.5 Max', id: 'spark-3.5-max', mode: 'chat' },
    { label: '讯飞星火 3.5', id: 'spark-3.5', mode: 'chat' },
    { label: '讯飞星火 Pro', id: 'spark-pro', mode: 'chat' },
    { label: '讯飞星火 Lite', id: 'spark-lite', mode: 'chat' },
    { label: '讯飞星火 V1.5', id: 'spark-v1.5', mode: 'chat' },
    { label: '讯飞星火 Vision', id: 'spark-vision', mode: 'multimodal' }
  ],
  'Zhipu': [
    { label: 'GLM-4.0-0125', id: 'glm-4-0125', mode: 'chat' },
    { label: 'GLM-4', id: 'glm-4', mode: 'chat' },
    { label: 'GLM-4-0520', id: 'glm-4-0520', mode: 'chat' },
    { label: 'GLM-4-Air', id: 'glm-4-air', mode: 'chat' },
    { label: 'GLM-4-Flash', id: 'glm-4-flash', mode: 'chat' },
    { label: 'GLM-4-Plus', id: 'glm-4-plus', mode: 'chat' },
    { label: 'GLM-3 Turbo', id: 'glm-3-turbo', mode: 'chat' },
    { label: 'GLM-4V', id: 'glm-4v', mode: 'multimodal' },
    { label: 'GLM-4V-Plus', id: 'glm-4v-plus', mode: 'multimodal' },
    { label: 'CogView-3-Plus', id: 'cogview-3-plus', mode: 'image-generation' },
    { label: 'CogView-3', id: 'cogview-3', mode: 'image-generation' }
  ],
  'Moonshot': [
    { label: 'Moonshot V1 128K', id: 'moonshot-v1-128k', mode: 'chat' },
    { label: 'Moonshot V1 32K', id: 'moonshot-v1-32k', mode: 'chat' },
    { label: 'Moonshot V1 16K', id: 'moonshot-v1-16k', mode: 'chat' },
    { label: 'Moonshot V1 8K', id: 'moonshot-v1-8k', mode: 'chat' }
  ],
  'Baichuan': [
    { label: 'Baichuan 4', id: 'Baichuan4', mode: 'chat' },
    { label: 'Baichuan 3 Turbo', id: 'Baichuan3-Turbo', mode: 'chat' },
    { label: 'Baichuan 3-Turbo-128k', id: 'Baichuan3-Turbo-128k', mode: 'chat' },
    { label: 'Baichuan 2-Turbo', id: 'Baichuan2-Turbo', mode: 'chat' }
  ],
  'Lingyi': [
    { label: 'Yi-Large-Turbo', id: 'yi-large-turbo', mode: 'chat' },
    { label: 'Yi-Large', id: 'yi-large', mode: 'chat' },
    { label: 'Yi-Lightning', id: 'yi-lightning', mode: 'chat' },
    { label: 'Yi-Medium', id: 'yi-medium', mode: 'chat' },
    { label: 'Yi-Spark', id: 'yi-spark', mode: 'chat' },
    { label: 'Yi-VL', id: 'yi-vision', mode: 'multimodal' }
  ],
  '360': [
    { label: '360GPT S2 Pro', id: '360gpt-pro', mode: 'chat' },
    { label: '360GPT S2 Turbo', id: '360gpt-turbo', mode: 'chat' },
    { label: '360GPT S2 Lite', id: '360gpt-lite', mode: 'chat' }
  ],
  'SenseTime': [
    { label: '日日新 5.0', id: 'nova-ptc-xl-v1', mode: 'chat' },
    { label: '日日新 4.0 Ultra', id: 'sensechat-5', mode: 'chat' },
    { label: '日日新 4.0', id: 'sensechat-4', mode: 'chat' },
    { label: '日日新 3.5', id: 'sensechat-3.5', mode: 'chat' },
    { label: '秒画 5.0', id: 'sac_plus', mode: 'image-generation' },
    { label: '秒画 4.0', id: 'sac_v4', mode: 'image-generation' }
  ],
  'Minimax': [
    { label: 'abab 6.5s', id: 'abab6.5s-chat', mode: 'chat' },
    { label: 'abab 6.5', id: 'abab6.5-chat', mode: 'chat' },
    { label: 'abab 5.5', id: 'abab5.5-chat', mode: 'chat' },
    { label: 'abab 5.5s', id: 'abab5.5s-chat', mode: 'chat' },
    { label: 'abab 4.0', id: 'abab4-chat', mode: 'chat' }
  ],

  // 自定义
  'Custom': []
};

// 供应商详细信息配置
export const PROVIDER_CONFIGS: Record<ApiProvider, ProviderConfig> = {
  // 国外主流
  'OpenAI': {
    id: 'OpenAI',
    name: 'OpenAI',
    displayName: 'OpenAI',
    category: 'international',
    website: 'https://openai.com',
    defaultEndpoint: 'https://api.openai.com/v1',
    models: PROVIDER_MODELS['OpenAI'],
    isEditable: false
  },
  'Anthropic': {
    id: 'Anthropic',
    name: 'Anthropic',
    displayName: 'Anthropic',
    category: 'international',
    website: 'https://anthropic.com',
    defaultEndpoint: 'https://api.anthropic.com/v1',
    models: PROVIDER_MODELS['Anthropic'],
    isEditable: false
  },
  'Google': {
    id: 'Google',
    name: 'Google',
    displayName: 'Google Gemini',
    category: 'international',
    website: 'https://ai.google.dev',
    defaultEndpoint: 'https://generativelanguage.googleapis.com/v1',
    models: PROVIDER_MODELS['Google'],
    isEditable: false
  },
  'Microsoft': {
    id: 'Microsoft',
    name: 'Microsoft',
    displayName: 'Microsoft Azure',
    category: 'international',
    website: 'https://azure.microsoft.com/en-us/products/ai-services/openai-service',
    defaultEndpoint: 'https://your-resource.openai.azure.com',
    models: PROVIDER_MODELS['Microsoft'],
    isEditable: true
  },
  'Meta': {
    id: 'Meta',
    name: 'Meta',
    displayName: 'Meta Llama',
    category: 'international',
    website: 'https://llama.meta.com',
    models: PROVIDER_MODELS['Meta'],
    isEditable: true
  },
  'Mistral': {
    id: 'Mistral',
    name: 'Mistral',
    displayName: 'Mistral AI',
    category: 'international',
    website: 'https://mistral.ai',
    defaultEndpoint: 'https://api.mistral.ai/v1',
    models: PROVIDER_MODELS['Mistral'],
    isEditable: false
  },
  'Cohere': {
    id: 'Cohere',
    name: 'Cohere',
    displayName: 'Cohere',
    category: 'international',
    website: 'https://cohere.com',
    defaultEndpoint: 'https://api.cohere.ai/v1',
    models: PROVIDER_MODELS['Cohere'],
    isEditable: false
  },
  'HuggingFace': {
    id: 'HuggingFace',
    name: 'HuggingFace',
    displayName: 'Hugging Face',
    category: 'international',
    website: 'https://huggingface.co',
    defaultEndpoint: 'https://api-inference.huggingface.co',
    models: PROVIDER_MODELS['HuggingFace'],
    isEditable: true
  },
  'Stability': {
    id: 'Stability',
    name: 'Stability',
    displayName: 'Stability AI',
    category: 'international',
    website: 'https://stability.ai',
    defaultEndpoint: 'https://api.stability.ai/v1',
    models: PROVIDER_MODELS['Stability'],
    isEditable: false
  },
  'Replicate': {
    id: 'Replicate',
    name: 'Replicate',
    displayName: 'Replicate',
    category: 'international',
    website: 'https://replicate.com',
    models: PROVIDER_MODELS['Replicate'],
    isEditable: true
  },
  'TogetherAI': {
    id: 'TogetherAI',
    name: 'TogetherAI',
    displayName: 'Together AI',
    category: 'international',
    website: 'https://together.ai',
    defaultEndpoint: 'https://api.together.xyz/v1',
    models: PROVIDER_MODELS['TogetherAI'],
    isEditable: true
  },
  'Perplexity': {
    id: 'Perplexity',
    name: 'Perplexity',
    displayName: 'Perplexity',
    category: 'international',
    website: 'https://perplexity.ai',
    defaultEndpoint: 'https://api.perplexity.ai',
    models: PROVIDER_MODELS['Perplexity'],
    isEditable: false
  },
  'Groq': {
    id: 'Groq',
    name: 'Groq',
    displayName: 'Groq',
    category: 'international',
    website: 'https://groq.com',
    defaultEndpoint: 'https://api.groq.com/openai/v1',
    models: PROVIDER_MODELS['Groq'],
    isEditable: false
  },
  'DeepSeek': {
    id: 'DeepSeek',
    name: 'DeepSeek',
    displayName: 'DeepSeek',
    category: 'international',
    website: 'https://deepseek.com',
    defaultEndpoint: 'https://api.deepseek.com/v1',
    models: PROVIDER_MODELS['DeepSeek'],
    isEditable: false
  },
  'xAI': {
    id: 'xAI',
    name: 'xAI',
    displayName: 'xAI Grok',
    category: 'international',
    website: 'https://x.ai',
    defaultEndpoint: 'https://api.x.ai/v1',
    models: PROVIDER_MODELS['xAI'],
    isEditable: false
  },
  'Midjourney': {
    id: 'Midjourney',
    name: 'Midjourney',
    displayName: 'Midjourney',
    category: 'international',
    website: 'https://midjourney.com',
    models: PROVIDER_MODELS['Midjourney'],
    isEditable: true
  },

  // 国内主流
  'Doubao': {
    id: 'Doubao',
    name: 'Doubao',
    displayName: '字节豆包',
    category: 'domestic',
    website: 'https://www.volcengine.com/product/ark',
    defaultEndpoint: 'https://ark.cn-beijing.volces.com/api/v3',
    models: PROVIDER_MODELS['Doubao'],
    isEditable: false
  },
  'Baidu': {
    id: 'Baidu',
    name: 'Baidu',
    displayName: '百度文心',
    category: 'domestic',
    website: 'https://yiyan.baidu.com',
    defaultEndpoint: 'https://aip.baidubce.com/rpc/2.0/ai_custom/v1',
    models: PROVIDER_MODELS['Baidu'],
    isEditable: false
  },
  'Aliyun': {
    id: 'Aliyun',
    name: 'Aliyun',
    displayName: '阿里通义',
    category: 'domestic',
    website: 'https://tongyi.aliyun.com',
    defaultEndpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    models: PROVIDER_MODELS['Aliyun'],
    isEditable: false
  },
  'Tencent': {
    id: 'Tencent',
    name: 'Tencent',
    displayName: '腾讯混元',
    category: 'domestic',
    website: 'https://hunyuan.tencent.com',
    defaultEndpoint: 'https://api.hunyuan.cloud.tencent.com/v1',
    models: PROVIDER_MODELS['Tencent'],
    isEditable: false
  },
  'iFlytek': {
    id: 'iFlytek',
    name: 'iFlytek',
    displayName: '科大讯飞',
    category: 'domestic',
    website: 'https://xinghuo.xfyun.cn',
    defaultEndpoint: 'https://spark-api.xf-yun.com/v1',
    models: PROVIDER_MODELS['iFlytek'],
    isEditable: false
  },
  'Zhipu': {
    id: 'Zhipu',
    name: 'Zhipu',
    displayName: '智谱AI',
    category: 'domestic',
    website: 'https://open.bigmodel.cn',
    defaultEndpoint: 'https://open.bigmodel.cn/api/paas/v4',
    models: PROVIDER_MODELS['Zhipu'],
    isEditable: false
  },
  'Moonshot': {
    id: 'Moonshot',
    name: 'Moonshot',
    displayName: '月之暗面',
    category: 'domestic',
    website: 'https://platform.moonshot.cn',
    defaultEndpoint: 'https://api.moonshot.cn/v1',
    models: PROVIDER_MODELS['Moonshot'],
    isEditable: false
  },
  'Baichuan': {
    id: 'Baichuan',
    name: 'Baichuan',
    displayName: '百川智能',
    category: 'domestic',
    website: 'https://platform.baichuan-ai.com',
    defaultEndpoint: 'https://api.baichuan-ai.com/v1',
    models: PROVIDER_MODELS['Baichuan'],
    isEditable: false
  },
  'Lingyi': {
    id: 'Lingyi',
    name: 'Lingyi',
    displayName: '零一万物',
    category: 'domestic',
    website: 'https://platform.lingyiwanwu.com',
    defaultEndpoint: 'https://api.lingyiwanwu.com/v1',
    models: PROVIDER_MODELS['Lingyi'],
    isEditable: false
  },
  '360': {
    id: '360',
    name: '360',
    displayName: '360智脑',
    category: 'domestic',
    website: 'https://ai.360.cn',
    models: PROVIDER_MODELS['360'],
    isEditable: true
  },
  'SenseTime': {
    id: 'SenseTime',
    name: 'SenseTime',
    displayName: '商汤日日新',
    category: 'domestic',
    website: 'https://sensestorm.sensetime.com',
    models: PROVIDER_MODELS['SenseTime'],
    isEditable: true
  },
  'Minimax': {
    id: 'Minimax',
    name: 'Minimax',
    displayName: 'MiniMax',
    category: 'domestic',
    website: 'https://api.minimax.chat',
    defaultEndpoint: 'https://api.minimax.chat/v1',
    models: PROVIDER_MODELS['Minimax'],
    isEditable: true
  },

  // 自定义
  'Custom': {
    id: 'Custom',
    name: 'Custom',
    displayName: '自定义',
    category: 'custom',
    models: [],
    isEditable: true
  }
};

// 按分类获取供应商列表
export const getProvidersByCategory = (category: 'international' | 'domestic' | 'custom'): ApiProvider[] => {
  return Object.values(PROVIDER_CONFIGS)
    .filter(config => config.category === category)
    .map(config => config.id);
};
