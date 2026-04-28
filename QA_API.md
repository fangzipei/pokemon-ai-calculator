# 宝可梦知识问答接口

## 概述

新增的 `/api/qa` 接口可以回答关于宝可梦的各种知识问题，包括：

- 🎯 宝可梦的属性、特性、招式、进化链
- ⚔️ 对战策略、配置推荐、克制关系
- 📊 宝可梦的基础数据、种族值、学习招式
- 🏆 游戏规则、对战格式、竞技场信息

## API 端点

### POST /api/qa

回答宝可梦知识问题。

**请求体：**
```json
{
  "question": "烈咬陆鲨的特性是什么？"
}
```

**响应示例：**
```json
{
  "success": true,
  "data": {
    "answer": "烈咬陆鲨的特性有两个：...",
    "confidence": "high",
    "sources": ["官方宝可梦数据库", "竞技对战规则"],
    "meta": {
      "inputTokens": 1024,
      "cacheReadTokens": 512
    }
  }
}
```

## 请求参数

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| question | string | ✅ | 宝可梦相关的问题 |

## 响应字段

| 字段 | 类型 | 说明 |
|------|------|------|
| success | boolean | 请求是否成功 |
| data.answer | string | 问题的答案 |
| data.confidence | string | 答案的置信度：`high`、`medium`、`low` |
| data.sources | string[] | 信息来源（可选） |
| data.meta.inputTokens | number | 输入 token 数 |
| data.meta.cacheReadTokens | number | 缓存命中的 token 数 |

## 使用示例

### 基础问题

```bash
curl -X POST http://localhost:3000/api/qa \
  -H "Content-Type: application/json" \
  -d '{"question": "烈咬陆鲨的特性是什么？"}'
```

### 对战策略问题

```bash
curl -X POST http://localhost:3000/api/qa \
  -H "Content-Type: application/json" \
  -d '{"question": "烈咬陆鲨在VGC中的常见配置是什么？"}'
```

### 属性克制问题

```bash
curl -X POST http://localhost:3000/api/qa \
  -H "Content-Type: application/json" \
  -d '{"question": "龙属性招式对哪些属性有效果？"}'
```

### 进化链问题

```bash
curl -X POST http://localhost:3000/api/qa \
  -H "Content-Type: application/json" \
  -d '{"question": "喷火龙的进化链是什么？"}'
```

## 技术细节

### 缓存优化

问答接口使用 Claude API 的 Prompt Cache 功能：

- System Prompt 和 Tool Schema 都配置了缓存控制
- 超过 4096 tokens 后会命中缓存，节省约 90% 的 token 成本
- 响应中的 `cacheReadTokens` 字段表示缓存命中的 token 数

### 模型选择

使用 `claude-haiku-4-5-20251001` 模型：
- 速度快：适合实时问答
- 成本低：知识问答任务不需要最强的模型
- 足够聪明：能准确回答宝可梦相关问题

## 错误处理

### 缺少问题字段

```json
{
  "success": false,
  "error": "请提供有效的问题（question 字段不能为空）"
}
```

### 服务器错误

```json
{
  "success": false,
  "error": "Claude 未返回 tool_use 块，问答失败"
}
```

## 集成建议

### 前端集成

```typescript
async function askPokemonQuestion(question: string) {
  const response = await fetch('/api/qa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  
  const result = await response.json();
  
  if (result.success) {
    console.log('答案:', result.data.answer);
    console.log('置信度:', result.data.confidence);
  } else {
    console.error('错误:', result.error);
  }
}
```

### 与伤害计算接口结合

可以先用问答接口获取宝可梦信息，再用伤害计算接口进行对战模拟：

```bash
# 1. 先问：烈咬陆鲨的常见配置
curl -X POST http://localhost:3000/api/qa \
  -H "Content-Type: application/json" \
  -d '{"question": "烈咬陆鲨在VGC中的常见配置是什么？"}'

# 2. 再计算：该配置对某个对手的伤害
curl -X POST http://localhost:3000/api/damage \
  -H "Content-Type: application/json" \
  -d '{"query": "252攻固执烈咬陆鲨地震 vs 252HP252防大胆铠甲鸟龟"}'
```

## 测试

### 快速测试

```bash
bash scripts/test-qa.sh
```

### 详细测试

```bash
bash scripts/test-qa-detailed.sh
```

这会测试多个常见的问答场景，并显示详细的结果。

### 手动测试

```bash
# 启动服务器
npm run dev

# 在另一个终端测试
curl -X POST http://localhost:3000/api/qa \
  -H "Content-Type: application/json" \
  -d '{"question": "烈咬陆鲨的特性是什么？"}' \
  | jq .
```

### 问题 1: "Claude 未返回 tool_use 块"

**原因**：在某些情况下，Claude 可能返回文本响应而不是结构化工具调用。

**解决方案**：
- 新版本已改进，会自动降级到文本响应处理
- 检查 Claude API 密钥是否正确配置
- 查看服务器日志中的详细错误信息

```bash
# 查看详细日志
npm run dev 2>&1 | grep -i "qa-parser"
```

### 问题 2: 响应超时

**原因**：Claude API 响应较慢或网络连接问题。

**解决方案**：
- 增加请求超时时间
- 检查网络连接
- 查看 Claude API 服务状态

### 问题 3: 答案不准确

**原因**：问题表述不清或涉及不在训练数据中的内容。

**解决方案**：
- 用更具体的问题重新提问
- 检查置信度字段，低置信度的答案可能不准确
- 对于最新游戏版本的内容，可能需要更新系统提示词

## 客户端集成

### TypeScript/JavaScript

```typescript
import PokemonQAClient from './src/clients/pokemon-qa-client';

const client = new PokemonQAClient('http://localhost:3000');

// 方式 1: 只获取答案
const answer = await client.getAnswer('烈咬陆鲨的特性是什么？');
console.log(answer);

// 方式 2: 获取完整结果
const result = await client.getFullResult('喷火龙的进化链是什么？');
if (result.success) {
  console.log('答案:', result.data.answer);
  console.log('置信度:', result.data.confidence);
}
```

### Python

```python
import requests
import json

def ask_pokemon_question(question):
    response = requests.post(
        'http://localhost:3000/api/qa',
        headers={'Content-Type': 'application/json'},
        json={'question': question}
    )
    return response.json()

# 使用
result = ask_pokemon_question('烈咬陆鲨的特性是什么？')
if result['success']:
    print(result['data']['answer'])
```

### cURL

```bash
curl -X POST http://localhost:3000/api/qa \
  -H "Content-Type: application/json" \
  -d '{"question": "烈咬陆鲨的特性是什么？"}' \
  | jq '.data.answer'
```
