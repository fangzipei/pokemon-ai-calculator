"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.damageRouter = void 0;
const express_1 = require("express");
const parser_1 = require("../../claude/parser");
const engine_1 = require("../../calculator/engine");
exports.damageRouter = (0, express_1.Router)();
/**
 * POST /api/damage
 * 自然语言 → Claude 解析 → 伤害计算
 */
exports.damageRouter.post('/', async (req, res, next) => {
    try {
        const { query } = req.body;
        if (!query || typeof query !== 'string' || query.trim().length === 0) {
            res.status(400).json({
                success: false,
                error: '请提供有效的查询字符串（query 字段不能为空）',
            });
            return;
        }
        console.log(`[damage] 收到查询: "${query}"`);
        // 1. Claude 解析自然语言
        const parseStart = Date.now();
        const parseResult = await (0, parser_1.parseBattleQuery)(query.trim());
        const parseTimeMs = Date.now() - parseStart;
        console.log(`[damage] Claude 解析完成 (${parseTimeMs}ms, cacheHit: ${parseResult.cacheHit})`);
        console.log(`[damage] 解析出 ${parseResult.scenarios.length} 个配置方案`);
        // 2. 对每个方案计算伤害
        const calcStart = Date.now();
        const scenarioResults = await Promise.all(parseResult.scenarios.map(async (scenario) => {
            console.log(`[damage] 计算方案: ${scenario.label}`);
            const calcResult = await (0, engine_1.calculateDamage)(scenario.params);
            console.log(`[damage]   结果: ${calcResult.description}`);
            return {
                label: scenario.label,
                damage: calcResult.damage,
                description: calcResult.description,
                isImmune: calcResult.isImmune,
                parsed: scenario.params,
            };
        }));
        const calcTimeMs = Date.now() - calcStart;
        console.log(`[damage] 全部计算完成 (${calcTimeMs}ms)`);
        const data = {
            scenarios: scenarioResults,
            meta: {
                parseTimeMs,
                calcTimeMs,
                generation: parseResult.scenarios[0]?.params.generation ?? 9,
                cacheHit: parseResult.cacheHit,
            },
        };
        const response = {
            success: true,
            data,
        };
        res.json(response);
    }
    catch (err) {
        next(err);
    }
});
/**
 * POST /api/damage/raw
 * 结构化参数 → 直接计算（跳过 Claude）
 */
exports.damageRouter.post('/raw', async (req, res, next) => {
    try {
        const { params } = req.body;
        if (!params || !params.attacker || !params.defender || !params.move) {
            res.status(400).json({
                success: false,
                error: '请提供完整的结构化参数（params.attacker, params.defender, params.move）',
            });
            return;
        }
        console.log(`[damage/raw] 直接计算:`, JSON.stringify(params, null, 2));
        // 补充默认值
        if (!params.generation)
            params.generation = 9;
        if (!params.attacker.level)
            params.attacker.level = 50;
        if (!params.defender.level)
            params.defender.level = 50;
        const calcStart = Date.now();
        const calcResult = await (0, engine_1.calculateDamage)(params);
        const calcTimeMs = Date.now() - calcStart;
        console.log(`[damage/raw] 计算完成 (${calcTimeMs}ms):`, calcResult.description);
        const data = {
            scenarios: [{
                    label: '直接计算',
                    damage: calcResult.damage,
                    description: calcResult.description,
                    isImmune: calcResult.isImmune,
                    parsed: params,
                }],
            meta: {
                parseTimeMs: 0,
                calcTimeMs,
                generation: params.generation,
            },
        };
        const response = {
            success: true,
            data,
        };
        res.json(response);
    }
    catch (err) {
        next(err);
    }
});
