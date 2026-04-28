"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.qaRouter = void 0;
const express_1 = require("express");
const qa_parser_1 = require("../../claude/qa-parser");
exports.qaRouter = (0, express_1.Router)();
/**
 * POST /api/qa
 * 宝可梦知识问答接口
 */
exports.qaRouter.post('/', async (req, res, next) => {
    try {
        const { question } = req.body;
        if (!question || typeof question !== 'string' || question.trim().length === 0) {
            res.status(400).json({
                success: false,
                error: '请提供有效的问题（question 字段不能为空）',
            });
            return;
        }
        console.log(`[qa] 收到问题: "${question}"`);
        const qaStart = Date.now();
        const qaResult = await (0, qa_parser_1.answerPokemonQuestion)(question.trim());
        const qaTimeMs = Date.now() - qaStart;
        console.log(`[qa] 问答完成 (${qaTimeMs}ms)`);
        const data = {
            answer: qaResult.answer,
            confidence: qaResult.confidence,
            sources: qaResult.sources,
            meta: {
                inputTokens: qaResult.inputTokens,
                cacheReadTokens: qaResult.cacheReadTokens,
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
