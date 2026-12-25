import { request } from './api.js';

export async function unloadOllamaVram() {
  const body = await request('/ollama/unload', { method: 'POST' });
  return body.data ?? body;
}
