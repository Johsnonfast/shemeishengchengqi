# API接口管理系统使用说明

## 概述

后台管理的API接口管理系统支持按功能分类管理不同的API配置，每个功能可以配置多个API提供者，方便灵活切换和测试不同的API服务。

## 功能类型

系统支持三种功能类型，每种类型可以独立配置API：

### 1. 图片创作 (image-generation)
- **图标**: 🎨
- **描述**: 首页图片生成功能使用的API接口
- **用途**: AI图片生成、商品图创作等

### 2. 标题文案 (title-generation)
- **图标**: ✍️
- **描述**: 批量标题文案生成功能使用的API接口
- **用途**: 社媒文案、产品标题、营销文案等

### 3. 提示词管理 (prompt-management)
- **图标**: 💡
- **描述**: 提示词库优化和管理功能使用的API接口
- **用途**: 提示词优化、智能推荐、内容生成等

## 支持的API提供商

系统内置了以下主流API提供商的预设模型：

- **Doubao**: 豆包大模型（推荐）
  - Doubao Pro
  - Doubao Lite

- **OpenAI**: OpenAI大模型
  - GPT-4o
  - GPT-4 Turbo
  - GPT-3.5 Turbo

- **Anthropic**: Claude系列
  - Claude 3 Opus
  - Claude 3 Sonnet
  - Claude 3 Haiku

- **Google**: Gemini系列
  - Gemini Pro
  - Gemini Ultra

- **Stability**: 稳定扩散系列
  - Stable Diffusion XL
  - Stable Diffusion v2.1

- **Custom**: 自定义API
  - 可配置任意兼容的API端点

## 使用指南

### 访问API接口管理

1. 使用管理员账号登录后台
2. 点击左侧菜单的 "API配置"
3. 进入API接口管理页面

### 添加API配置

1. 点击右上角的 "添加API配置" 按钮
2. 填写以下信息：
   - **功能类型**: 选择API用于哪个功能（图片创作/标题文案/提示词管理）
   - **API提供商**: 选择API提供商
   - **模型**: 从下拉列表选择或输入自定义模型名称
   - **模型ID**: 输入模型的唯一标识符
   - **API密钥**: 输入真实的API密钥
   - **API端点**: 仅自定义API需要填写
   - **优先级**: 数字越小优先级越高（默认1）
   - **启用此配置**: 是否立即激活此API

3. 点击 "保存配置"

### 管理API配置

每个API配置卡片提供以下操作：

- **显示/隐藏API密钥**: 点击眼睛图标查看或隐藏密钥
- **测试API**: 点击测试图标验证API连接是否正常
- **激活/停用**: 点击勾选图标启用或禁用API
- **删除**: 点击垃圾桶图标删除配置

### API测试

点击测试图标后，系统会：
1. 发送测试请求到API
2. 测量响应延迟
3. 验证API是否可用
4. 显示测试结果（成功/失败）

测试结果会显示：
- **状态**: 正常/错误/测试中
- **延迟**: 响应时间（毫秒）
- **最后测试时间**: 测试时间戳
- **测试消息**: 详细信息

## API配置字段说明

| 字段 | 必填 | 说明 |
|------|------|------|
| id | 自动生成 | 配置的唯一标识符 |
| functionType | 是 | 功能类型（image-generation/title-generation/prompt-management） |
| provider | 是 | API提供商 |
| modelName | 是 | 模型显示名称 |
| modelId | 是 | 模型ID，用于API调用 |
| apiKey | 是 | API密钥 |
| apiEndpoint | 否 | API端点，仅自定义API需要 |
| isActive | 否 | 是否激活，默认true |
| priority | 否 | 优先级，默认1，数字越小优先级越高 |
| createdAt | 自动生成 | 创建时间 |
| updatedAt | 自动生成 | 更新时间 |
| lastTested | 自动生成 | 最后测试时间 |
| testStatus | 自动生成 | 测试状态（success/error/pending/null） |
| testLatency | 自动生成 | 测试延迟（毫秒） |
| testMessage | 自动生成 | 测试消息 |

## 最佳实践

### 1. 配置多个API提供者
为每个功能类型配置多个API提供者，实现：
- 高可用性：一个API故障时自动切换
- 成本优化：根据优先级选择合适的API
- 功能对比：测试不同API的效果

### 2. 设置合理的优先级
- 优先级1: 主要使用的API（如豆包）
- 优先级2: 备用API（如OpenAI）
- 优先级3+: 测试或实验性API

### 3. 定期测试API
建议定期测试API连接，确保：
- API密钥有效
- 服务可用
- 延迟在可接受范围内

### 4. 安全管理API密钥
- 不要在代码中硬编码API密钥
- 使用后台管理界面配置密钥
- 定期更换API密钥
- 使用环境变量管理密钥（生产环境）

### 5. 监控API使用
- 关注API调用次数
- 监控API延迟
- 检查API错误率
- 分析API使用成本

## 常见问题

### Q: 如何切换API提供者？
A: 在API配置列表中，停用当前API，激活另一个API即可。

### Q: 可以同时使用多个API吗？
A: 可以，系统会根据优先级自动选择API。高优先级的API优先使用。

### Q: API测试失败怎么办？
A: 检查：
1. API密钥是否正确
2. API端点是否可访问
3. API配额是否充足
4. 网络连接是否正常

### Q: 如何配置自定义API？
A: 选择 "Custom" 提供商，并填写：
- 自定义模型名称
- 自定义模型ID
- API密钥
- API端点URL

### Q: API配置会丢失吗？
A: 目前使用内存存储，重启服务器后配置会恢复为默认值。生产环境建议使用数据库持久化。

## 技术架构

### 后端API端点

- `GET /api/admin/api-configs` - 获取所有API配置
- `POST /api/admin/api-configs` - 添加API配置
- `PUT /api/admin/api-configs/:id` - 更新API配置
- `DELETE /api/admin/api-configs/:id` - 删除API配置
- `POST /api/admin/api-configs/:id/test` - 测试API配置
- `PUT /api/admin/api-configs/:id/activate` - 激活/停用API配置

### 前端组件

- `ApiInterfaceManager` - API接口管理主组件
- `FUNCTION_TYPE_INFO` - 功能类型信息配置
- `PROVIDER_MODELS` - 提供商预设模型配置

### 数据存储

当前使用内存Map存储API配置，按功能类型分类：

```javascript
functionApiConfigs: Map<FunctionType, ApiConfig[]>
```

## 后续优化计划

1. **数据库持久化**: 使用PostgreSQL替代内存存储
2. **自动故障转移**: API失败时自动切换到备用API
3. **使用统计**: 记录API调用次数、成功率、延迟等指标
4. **成本管理**: 记录API使用成本，支持预算控制
5. **批量导入/导出**: 支持配置的批量管理
6. **API版本管理**: 支持同一API的不同版本配置
7. **更严格的测试**: 真实调用API进行验证
8. **权限管理**: 细粒度的API配置访问权限

## 技术支持

如有问题或建议，请联系技术支持团队。
