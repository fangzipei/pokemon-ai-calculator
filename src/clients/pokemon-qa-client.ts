/**
 * 宝可梦问答 API 客户端示例
 * 可用于前端或其他服务集成
 */

interface QAResponse {
  success: boolean;
  data?: {
    answer: string;
    confidence: 'high' | 'medium' | 'low';
    sources?: string[];
    meta: {
      inputTokens: number;
      cacheReadTokens: number;
    };
  };
  error?: string;
}

export class PokemonQAClient {
  private baseUrl: string;

  constructor(baseUrl: string = 'http://localhost:3000') {
    this.baseUrl = baseUrl;
  }

  /**
   * 提问宝可梦相关问题
   */
  async ask(question: string): Promise<QAResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/qa`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json() as QAResponse;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误',
      };
    }
  }

  /**
   * 提问并获取答案文本
   */
  async getAnswer(question: string): Promise<string | null> {
    const response = await this.ask(question);
    return response.success && response.data ? response.data.answer : null;
  }

  /**
   * 提问并获取完整结果
   */
  async getFullResult(question: string) {
    return this.ask(question);
  }
}

// 使用示例
if (require.main === module) {
  (async () => {
    const client = new PokemonQAClient();

    console.log('🤖 宝可梦问答客户端示例\n');

    // 示例 1: 获取答案
    console.log('📝 示例 1: 烈咬陆鲨的特性');
    const answer1 = await client.getAnswer('烈咬陆鲨的特性是什么？');
    console.log('答案:', answer1);
    console.log('');

    // 示例 2: 获取完整结果
    console.log('📝 示例 2: 喷火龙的进化链');
    const result2 = await client.getFullResult('喷火龙的进化链是什么？');
    if (result2.success && result2.data) {
      console.log('答案:', result2.data.answer);
      console.log('置信度:', result2.data.confidence);
      console.log('Token 数:', result2.data.meta.inputTokens);
      console.log('缓存命中:', result2.data.meta.cacheReadTokens);
    } else {
      console.log('错误:', result2.error);
    }
  })();
}

export default PokemonQAClient;
