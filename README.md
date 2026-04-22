# Pokemon Damage API

基于 Claude AI + Pokemon Showdown 引擎的宝可梦伤害计算 HTTP API。支持中文自然语言查询，由 Claude 解析对战描述并调用 PS 模拟引擎计算精确伤害区间。

## 依赖：Pokemon Showdown 项目

**本项目强依赖 `pokemon-showdown` 源码，需要将其克隆到与本项目并列的目录下，并提前完成编译。**

### 目录结构要求

```
vs_workspace/                      ← 共同父目录（名称任意）
├── pokemon-showdown/              ← PS 项目（必须与本项目同级）
│   └── dist/sim/index.js          ← 编译产物（ps-bridge 的加载目标）
└── pokemon-damage-api/            ← 本项目
    └── ps-bridge.js               ← 通过相对路径 ../pokemon-showdown 加载 PS
```

> 路径由 `ps-bridge.js` 第8行硬编码：
> ```js
> const PS_ROOT = path.resolve(__dirname, '../pokemon-showdown');
> ```
> 如果目录名不一致，修改这一行即可。

### 克隆并编译 PS

```bash
# 在共同父目录下执行
git clone https://github.com/smogon/pokemon-showdown.git
cd pokemon-showdown
npm install
node build
```

编译完成后确认 `pokemon-showdown/dist/sim/index.js` 存在。

---

## 安装与启动

### 1. 安装依赖

```bash
cd pokemon-damage-api
npm install
```

### 2. 配置环境变量

在项目根目录创建 `.env`：

```env
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx
# 可选：
# PORT=3000
# ANTHROPIC_BASE_URL=https://api.anthropic.com
```

### 3. 启动服务

```bash
# 开发模式（tsx 热重载）
npm run dev

# 生产模式
npm run build
npm start
```

启动成功输出：

```
🚀 Pokemon Damage API 已启动
   端口: 3000
   环境: development

📡 端点:
   GET  http://localhost:3000/health
   POST http://localhost:3000/api/damage       (自然语言)
   POST http://localhost:3000/api/damage/raw   (结构化参数)
```

---

## API 用法

### `GET /health`

健康检查。

```bash
curl http://localhost:3000/health
```

---

### `POST /api/damage` — 自然语言查询

由 Claude 将中文描述解析为结构化参数后计算伤害。

**请求体：**

```json
{ "query": "252攻固执烈咬陆鲨地震 vs 252HP252防大胆铠甲鸟龟" }
```

**示例：**

```bash
curl -X POST http://localhost:3000/api/damage \
  -H "Content-Type: application/json" \
  -d '{"query": "mega花叶蒂破灭之光打满HP的mega耿鬼"}'
```

**响应：**

```json
{
  "success": true,
  "data": {
    "damage": {
      "min": 50,
      "max": 59,
      "minPercent": 29.9,
      "maxPercent": 35.3,
      "rolls": [50, 51, 52, 53, 54, 55, 56, 57, 58, 59]
    },
    "description": "floetteeternalmega Light of Ruin vs. 252 HP gengarmega: 50-59 (29.9 - 35.3%)",
    "isImmune": false,
    "parsed": { "attacker": { "species": "floetteeternalmega", "level": 50 }, "..." : "..." },
    "meta": {
      "parseTimeMs": 1200,
      "calcTimeMs": 80,
      "generation": 9,
      "cacheHit": true
    }
  }
}
```

---

### `POST /api/damage/raw` — 结构化参数直接计算

跳过 Claude 解析，直接传入 PS 格式参数，适合程序对接。

**请求体：**

```json
{
  "params": {
    "attacker": {
      "species": "garchompmega",
      "nature": "adamant",
      "evs": { "atk": 252, "hp": 4, "spe": 252 },
      "item": "garchompite",
      "level": 50
    },
    "defender": {
      "species": "corviknight",
      "nature": "bold",
      "evs": { "hp": 252, "def": 252 },
      "level": 50
    },
    "move": "earthquake",
    "generation": 9,
    "field": {
      "weather": "sandstorm",
      "isCritical": false
    }
  }
}
```

---

## 解析规则说明

| 项目 | 默认值 | 说明 |
|------|--------|------|
| 世代 | 9（宝可梦冠军 mega 规则） | 包含 mega 进化，如 mega 花叶蒂 = `floetteeternalmega` |
| 等级 | 50 | 对战/竞技场景默认 50，故事场景默认 100 |
| 努力值 | 全 0 | 需明确说明，如"满HP"= `hp:252` |
| 个体值 | 全 31 | 通常无需指定 |

---

## 常见问题

### `无法加载 Pokemon Showdown 模块`

```
[ps-bridge] 无法加载 Pokemon Showdown 模块，路径: .../pokemon-showdown/dist/sim/index
[ps-bridge] 请先运行 cd ../pokemon-showdown && node build
```

原因：`../pokemon-showdown` 目录不存在或尚未编译。按照上方「依赖：Pokemon Showdown 项目」一节操作。

### `缺少环境变量 ANTHROPIC_API_KEY`

在项目根目录创建 `.env` 文件并填入有效的 API Key。

### PS 目录名不是 `pokemon-showdown`

修改 `ps-bridge.js` 第8行：

```js
const PS_ROOT = path.resolve(__dirname, '../你的PS目录名');
```
