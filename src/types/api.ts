import { ParsedBattleParams } from './battle-params';

// HTTP 请求类型
export interface DamageQueryRequest {
  query: string;  // 自然语言查询
}

export interface RawDamageRequest {
  params: ParsedBattleParams;  // 结构化参数，跳过 Claude 解析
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
  damage: DamageResult;
  description: string;
  isImmune?: boolean;
  parsed?: ParsedBattleParams;  // 返回解析后的参数，便于调试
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
