/**
 * 宝可梦知识问答解析器
 * 调用 Claude API 回答宝可梦相关问题
 */
import Anthropic from '@anthropic-ai/sdk';
import { getClient } from './client';
import { ANSWER_QUESTION_TOOL } from './qa-tools';
import { QA_SYSTEM_PROMPT } from './qa-prompts';

export interface QAResult {
  answer: string;
  confidence: 'high' | 'medium' | 'low';
  sources?: string[];
  inputTokens: number;
  cacheReadTokens: number;
}

/**
 * 调用 Claude API 回答宝可梦知识问题
 */
export async function answerPokemonQuestion(question: string): Promise<QAResult> {
  const client = getClient();

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 2048,
    system: [
      {
        type: 'text',
        text: QA_SYSTEM_PROMPT,
      },
    ],
    tools: [
      {
        ...ANSWER_QUESTION_TOOL,
      } as Anthropic.Tool,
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
  const toolUseBlock = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === 'tool_use'
  );

  // 如果有 tool_use 块，使用它
  if (toolUseBlock) {
    const rawResult = toolUseBlock.input as {
      answer: string;
      confidence: 'high' | 'medium' | 'low';
      sources?: string[];
    };

    const usage = response.usage as Anthropic.Usage & {
      cache_read_input_tokens?: number;
      cache_creation_input_tokens?: number;
    };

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
  const textBlock = response.content.find(
    (block): block is Anthropic.TextBlock => block.type === 'text'
  );

  if (textBlock) {
    const usage = response.usage as Anthropic.Usage & {
      cache_read_input_tokens?: number;
    };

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
