"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseBattleQuery = parseBattleQuery;
const client_1 = require("./client");
const tools_1 = require("./tools");
const prompts_1 = require("./prompts");
/**
 * 调用 Claude API 解析自然语言对战描述
 * - System Prompt + Tool Schema 均加 cache_control，命中后省 ~90% tokens
 * - 使用 tool_choice: forced，确保输出结构化数据
 */
async function parseBattleQuery(query) {
    const client = (0, client_1.getClient)();
    const response = await client.messages.create({
        model: 'claude-haiku-4-5-20251001', // 参数提取任务用 Haiku：速度最快，成本最低
        max_tokens: 1024, // 结构化提取输出量小，1024 足够
        // System Prompt 加 cache_control，超过 4096 tokens 后命中缓存
        system: [
            {
                type: 'text',
                text: prompts_1.SYSTEM_PROMPT,
                cache_control: { type: 'ephemeral' },
            },
        ],
        // Tool Schema 也加 cache_control（工具渲染在 system 之前）
        tools: [
            {
                ...tools_1.EXTRACT_BATTLE_PARAMS_TOOL,
                cache_control: { type: 'ephemeral' },
            },
        ],
        tool_choice: { type: 'tool', name: 'extract_battle_params' },
        messages: [
            {
                role: 'user',
                content: query,
            },
        ],
    });
    // 提取 tool_use 块
    const toolUseBlock = response.content.find((block) => block.type === 'tool_use');
    if (!toolUseBlock) {
        throw new Error('Claude 未返回 tool_use 块，解析失败');
    }
    const rawResult = toolUseBlock.input;
    // 为每个 scenario 补充默认值
    const scenarios = rawResult.scenarios.map(scenario => {
        const params = {
            attacker: scenario.attacker,
            defender: scenario.defender,
            move: scenario.move,
            generation: scenario.generation ?? 9,
            field: scenario.field,
        };
        if (!params.attacker.level)
            params.attacker.level = 50;
        if (!params.defender.level)
            params.defender.level = 50;
        return {
            label: scenario.label,
            params,
        };
    });
    const usage = response.usage;
    const cacheReadTokens = usage.cache_read_input_tokens ?? 0;
    const cacheHit = cacheReadTokens > 0;
    return {
        scenarios,
        cacheHit,
        inputTokens: usage.input_tokens,
        cacheReadTokens,
    };
}
