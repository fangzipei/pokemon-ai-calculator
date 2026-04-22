import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config';

let _client: Anthropic | null = null;

export function getClient(): Anthropic {
  if (!_client) {
    _client = new Anthropic({
      apiKey: config.anthropicApiKey,
      ...(config.anthropicBaseUrl && { baseURL: config.anthropicBaseUrl }),
    });
  }
  return _client;
}
