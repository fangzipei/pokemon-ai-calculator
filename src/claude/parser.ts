import Anthropic from '@anthropic-ai/sdk';
import { getClient } from './client';
import { EXTRACT_BATTLE_PARAMS_TOOL } from './tools';
import { SYSTEM_PROMPT } from './prompts';
import { ParsedBattleParams } from '../types/battle-params';

export interface ParseResult {
  scenarios: Array<{
    label: string;
    params: ParsedBattleParams;
  }>;
  cacheHit: boolean;
  inputTokens: number;
  cacheReadTokens: number;
}

/**
 * 调用 Claude API 解析自然语言对战描述
 * - System Prompt + Tool Schema 均加 cache_control，命中后省 ~90% tokens
 * - 使用 tool_choice: forced，确保输出结构化数据
 */
export async function parseBattleQuery(query: string): Promise<ParseResult> {
  const client = getClient();

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',  // 参数提取任务用 Haiku：速度最快，成本最低
    max_tokens: 1024,           // 结构化提取输出量小，1024 足够
    // System Prompt 加 cache_control，超过 4096 tokens 后命中缓存
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      },
    ],
    // Tool Schema 也加 cache_control（工具渲染在 system 之前）
    tools: [
      {
        ...EXTRACT_BATTLE_PARAMS_TOOL,
        cache_control: { type: 'ephemeral' },
      } as Anthropic.Tool,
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
  const toolUseBlock = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === 'tool_use'
  );

  if (!toolUseBlock) {
    throw new Error('Claude 未返回 tool_use 块，解析失败');
  }

  const rawResult = toolUseBlock.input as { scenarios: Array<{
    label: string;
    attacker: any;
    defender: any;
    move: string;
    generation?: number;
    field?: any;
    uncertainty?: string;
  }> };

  // 为每个 scenario 补充默认值
  const scenarios = rawResult.scenarios.map(scenario => {
    const params: ParsedBattleParams = {
      attacker: scenario.attacker,
      defender: scenario.defender,
      move: scenario.move,
      generation: scenario.generation ?? 9,
      field: scenario.field,
    };

    if (!params.attacker.level) params.attacker.level = 50;
    if (!params.defender.level) params.defender.level = 50;

    return {
      label: scenario.label,
      params,
    };
  });

  const usage = response.usage as Anthropic.Usage & {
    cache_read_input_tokens?: number;
    cache_creation_input_tokens?: number;
  };

  const cacheReadTokens = usage.cache_read_input_tokens ?? 0;
  const cacheHit = cacheReadTokens > 0;

  return {
    scenarios,
    cacheHit,
    inputTokens: usage.input_tokens,
    cacheReadTokens,
  };
}
