import { ParsedBattleParams } from './battle-params';

// HTTP 请求类型
export interface DamageQueryRequest {
  query: string;  // 自然语言查询
}

export interface RawDamageRequest {
  params: ParsedBattleParams;  // 结构化参数，跳过 Claude 解析
}

// 问答相关类型
export interface QARequest {
  question: string;  // 宝可梦知识问题
}

export interface QAResponseData {
  answer: string;
  confidence: 'high' | 'medium' | 'low';
  sources?: string[];
  meta: {
    inputTokens: number;
    cacheReadTokens: number;
  };
}

// HTTP 响应类型
export interface DamageResult {
  min: number;
  max: number;
  minPercent: number;
  maxPercent: number;
  rolls: number[];
}

export interface DamageResponseData {
  scenarios: Array<{
    label: string;
    damage: DamageResult;
    description: string;
    isImmune?: boolean;
    parsed: ParsedBattleParams;
  }>;
  meta: {
    parseTimeMs: number;
    calcTimeMs: number;
    generation: number;
    cacheHit?: boolean;
  };
}

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  details?: string;
}

export type ApiResponse<T = unknown> = ApiSuccessResponse<T> | ApiErrorResponse;
