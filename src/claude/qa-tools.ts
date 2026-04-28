/**
 * 宝可梦知识问答工具定义
 */
import Anthropic from '@anthropic-ai/sdk';

export const ANSWER_QUESTION_TOOL: Anthropic.Tool = {
  name: 'answer_pokemon_question',
  description: '回答关于宝可梦的知识问题',
  input_schema: {
    type: 'object' as const,
    properties: {
      answer: {
        type: 'string',
        description: '对用户问题的详细回答',
      },
      confidence: {
        type: 'string',
        enum: ['high', 'medium', 'low'],
        description: '回答的置信度',
      },
      sources: {
        type: 'array',
        items: { type: 'string' },
        description: '信息来源或相关参考',
      },
    },
    required: ['answer', 'confidence'],
  },
};
