"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ANSWER_QUESTION_TOOL = void 0;
exports.ANSWER_QUESTION_TOOL = {
    name: 'answer_pokemon_question',
    description: '回答关于宝可梦的知识问题',
    input_schema: {
        type: 'object',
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
