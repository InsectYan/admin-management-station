'use strict';

const Service = require('egg').Service;

function failedSide(err, fallback) {
  return {
    status: 'failed',
    error: err?.message || fallback,
  };
}

class VramService extends Service {
  /**
   * 释放本机 Ollama 与 ComfyUI 占用的显存。一侧不可达时仍尝试另一侧。
   */
  async release() {
    let ollama;
    try {
      ollama = await this.service.ollama.unloadLoadedModels();
    } catch (err) {
      this.ctx.logger.warn('[vram] ollama %s', err.message);
      ollama = failedSide(err, '释放 Ollama 显存失败');
    }

    let comfy;
    try {
      comfy = await this.service.comfy.releaseIfOccupied();
    } catch (err) {
      this.ctx.logger.warn('[vram] comfy %s', err.message);
      comfy = failedSide(err, '释放 ComfyUI 显存失败');
    }

    const ollamaOk = ollama.status !== 'failed';
    const comfyOk = comfy.status !== 'failed';
    if (!ollamaOk && !comfyOk) {
      const err = new Error(ollama.error || comfy.error || '释放显存失败');
      err.status = 502;
      throw err;
    }

    const ollamaIdle = ollama.status === 'idle';
    const comfyIdle = comfy.status === 'idle' || comfy.status === 'unavailable';
    const partial = ollama.status === 'partial' || comfy.status === 'partial' || !ollamaOk || comfy.status === 'failed';
    let status = 'unloaded';
    if (ollamaIdle && comfyIdle && ollamaOk) status = 'idle';
    else if (partial) status = 'partial';

    return {
      status,
      unloaded: ollama.unloaded || [],
      remaining: ollama.remaining || [],
      vram_before: (Number(ollama.vram_before) || 0) + (Number(comfy.torch_before) || Number(comfy.vram_before) || 0),
      vram_after: (Number(ollama.vram_after) || 0) + (Number(comfy.torch_after) || Number(comfy.vram_after) || 0),
      ollama_running: ollama.ollama_running !== false && ollama.status !== 'failed',
      ollama,
      comfy,
    };
  }
}

module.exports = VramService;
