"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.answerPokemonQuestion = answerPokemonQuestion;
const client_1 = require("./client");
const qa_tools_1 = require("./qa-tools");
const qa_prompts_1 = require("./qa-prompts");
/**
 * 调用 Claude API 回答宝可梦知识问题
 */
async function answerPokemonQuestion(question) {
    const client = (0, client_1.getClient)();
    const response = await client.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 2048,
        system: [
            {
                type: 'text',
                text: qa_prompts_1.QA_SYSTEM_PROMPT,
            },
        ],
        tools: [
            {
                ...qa_tools_1.ANSWER_QUESTION_TOOL,
            },
        ],
        tool_choice: { type: 'auto' },
        messages: [
            {
                role: 'user',
                content: question,
            },
        ],
    });
    // 提取 tool_use 块
    const toolUseBlock = response.content.find((block) => block.type === 'tool_use');
    // 如果有 tool_use 块，使用它
    if (toolUseBlock) {
        const rawResult = toolUseBlock.input;
        const usage = response.usage;
        const cacheReadTokens = usage.cache_read_input_tokens ?? 0;
        return {
            answer: rawResult.answer,
            confidence: rawResult.confidence,
            sources: rawResult.sources,
            inputTokens: usage.input_tokens,
            cacheReadTokens,
        };
    }
    // 备选方案：如果没有 tool_use 块，尝试从文本块提取答案
    const textBlock = response.content.find((block) => block.type === 'text');
    if (textBlock) {
        const usage = response.usage;
        const cacheReadTokens = usage.cache_read_input_tokens ?? 0;
        return {
            answer: textBlock.text,
            confidence: 'medium',
            inputTokens: usage.input_tokens,
            cacheReadTokens,
        };
    }
    // 都没有的情况下抛出错误
    console.error('[qa-parser] 响应内容:', JSON.stringify(response.content, null, 2));
    throw new Error('Claude 未返回有效的响应块（既无 tool_use 也无 text）');
}
