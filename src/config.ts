import dotenv from 'dotenv';
dotenv.config();

export const config = {
  anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? '',
  anthropicBaseUrl: process.env.ANTHROPIC_BASE_URL ?? '',
  port: parseInt(process.env.PORT ?? '3000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
};

if (!config.anthropicApiKey) {
  console.error('❌ 缺少环境变量 ANTHROPIC_API_KEY，请在 .env 文件中配置');
  process.exit(1);
}
