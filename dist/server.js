"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("./config"); // 最先加载，确保环境变量验证
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const config_1 = require("./config");
const damage_1 = require("./api/routes/damage");
const qa_1 = require("./api/routes/qa");
const errorHandler_1 = require("./api/middleware/errorHandler");
const app = (0, express_1.default)();
// 中间件
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: '1mb' }));
// 健康检查
app.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        service: 'pokemon-damage-api',
        timestamp: new Date().toISOString(),
    });
});
// API 路由
app.use('/api/damage', damage_1.damageRouter);
app.use('/api/qa', qa_1.qaRouter);
// 404 处理
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        error: '接口不存在',
    });
});
// 错误处理中间件（必须放在最后）
app.use(errorHandler_1.errorHandler);
// 启动服务器
app.listen(config_1.config.port, () => {
    console.log(`\n🚀 Pokemon Damage API 已启动`);
    console.log(`   端口: ${config_1.config.port}`);
    console.log(`   环境: ${config_1.config.nodeEnv}`);
    console.log(`\n📡 端点:`);
    console.log(`   GET  http://localhost:${config_1.config.port}/health`);
    console.log(`   POST http://localhost:${config_1.config.port}/api/damage       (伤害计算 - 自然语言)`);
    console.log(`   POST http://localhost:${config_1.config.port}/api/damage/raw   (伤害计算 - 结构化参数)`);
    console.log(`   POST http://localhost:${config_1.config.port}/api/qa           (宝可梦知识问答)`);
    console.log(`\n💡 示例:`);
    console.log(`   curl -X POST http://localhost:${config_1.config.port}/api/damage \\`);
    console.log(`     -H "Content-Type: application/json" \\`);
    console.log(`     -d '{"query": "252攻固执烈咬陆鲨地震 vs 252HP252防大胆铠甲鸟龟"}'`);
    console.log(`   curl -X POST http://localhost:${config_1.config.port}/api/qa \\`);
    console.log(`     -H "Content-Type: application/json" \\`);
    console.log(`     -d '{"question": "烈咬陆鲨的特性是什么？"}'`);
    console.log('');
});
exports.default = app;
