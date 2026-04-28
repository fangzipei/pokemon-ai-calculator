import { Router, Request, Response, NextFunction } from 'express';
import { answerPokemonQuestion } from '../../claude/qa-parser';
import {
  QARequest,
  QAResponseData,
  ApiSuccessResponse,
} from '../../types/api';

export const qaRouter = Router();

/**
 * POST /api/qa
 * 宝可梦知识问答接口
 */
qaRouter.post('/', async (
  req: Request<object, object, QARequest>,
  res: Response,
  next: NextFunction
): Promise<void> => {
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
    const qaResult = await answerPokemonQuestion(question.trim());
    const qaTimeMs = Date.now() - qaStart;

    console.log(`[qa] 问答完成 (${qaTimeMs}ms)`);

    const data: QAResponseData = {
      answer: qaResult.answer,
      confidence: qaResult.confidence,
      sources: qaResult.sources,
      meta: {
        inputTokens: qaResult.inputTokens,
        cacheReadTokens: qaResult.cacheReadTokens,
      },
    };

    const response: ApiSuccessResponse<QAResponseData> = {
      success: true,
      data,
    };

    res.json(response);
  } catch (err) {
    next(err);
  }
});
