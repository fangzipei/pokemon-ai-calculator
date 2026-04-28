import './config';  // 最先加载，确保环境变量验证

import express from 'express';
import cors from 'cors';
import { config } from './config';
import { damageRouter } from './api/routes/damage';
import { qaRouter } from './api/routes/qa';
import { errorHandler } from './api/middleware/errorHandler';

const app = express();

// 中间件
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// 健康检查
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'pokemon-damage-api',
    timestamp: new Date().toISOString(),
  });
});

// API 路由
app.use('/api/damage', damageRouter);
app.use('/api/qa', qaRouter);

// 404 处理
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: '接口不存在',
  });
});

// 错误处理中间件（必须放在最后）
app.use(errorHandler);

// 启动服务器
app.listen(config.port, () => {
  console.log(`\n🚀 Pokemon Damage API 已启动`);
  console.log(`   端口: ${config.port}`);
  console.log(`   环境: ${config.nodeEnv}`);
  console.log(`\n📡 端点:`);
  console.log(`   GET  http://localhost:${config.port}/health`);
  console.log(`   POST http://localhost:${config.port}/api/damage       (伤害计算 - 自然语言)`);
  console.log(`   POST http://localhost:${config.port}/api/damage/raw   (伤害计算 - 结构化参数)`);
  console.log(`   POST http://localhost:${config.port}/api/qa           (宝可梦知识问答)`);
  console.log(`\n💡 示例:`);
  console.log(`   curl -X POST http://localhost:${config.port}/api/damage \\`);
  console.log(`     -H "Content-Type: application/json" \\`);
  console.log(`     -d '{"query": "252攻固执烈咬陆鲨地震 vs 252HP252防大胆炽焰咆啸虎"}'`);
  console.log(`   curl -X POST http://localhost:${config.port}/api/qa \\`);
  console.log(`     -H "Content-Type: application/json" \\`);
  console.log(`     -d '{"question": "烈咬陆鲨的特性是什么？"}'`);
  console.log('');
});

export default app;
