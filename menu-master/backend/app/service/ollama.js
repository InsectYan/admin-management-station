'use strict';

const Service = require('egg').Service;

function normalizeBase(url) {
  return String(url || '')
    .trim()
    .replace(/\/v1\/?$/, '')
    .replace(/\/$/, '');
}

function modelName(item) {
  return String(item?.name || item?.model || '').trim();
}

function vramOf(models) {
  return (models || []).reduce((sum, item) => sum + (Number(item.size_vram) || 0), 0);
}

class OllamaService extends Service {
  ollamaBases() {
    const configured = normalizeBase(this.config.ollama?.baseUrl || 'http://127.0.0.1:11434');
    const bases = [];
    if (/127\.0\.0\.1|localhost/.test(configured)) {
      bases.push(configured.replace(/127\.0\.0\.1|localhost/, 'host.docker.internal'));
    }
    bases.push(configured);
    return [ ...new Set(bases.filter(Boolean)) ];
  }

  timeoutMs() {
    return Number(this.config.ollama?.timeout) || 20000;
  }

  async request(base, path, options = {}) {
    return this.ctx.curl(`${base}${path}`, {
      timeout: options.timeout || this.timeoutMs(),
      ...options,
    });
  }

  async listLoaded(base) {
    const res = await this.request(base, '/api/ps', {
      method: 'GET',
      dataType: 'json',
      timeout: 4000,
    });
    if (res.status !== 200) {
      const err = new Error(`Ollama /api/ps HTTP ${res.status}`);
      err.status = 502;
      throw err;
    }
    return Array.isArray(res.data?.models) ? res.data.models : [];
  }

  async unloadModel(base, model) {
    const generate = await this.request(base, '/api/generate', {
      method: 'POST',
      contentType: 'json',
      data: { model, prompt: '', keep_alive: 0, stream: false },
      dataType: 'json',
    });
    if (generate.status === 200) return true;

    const chat = await this.request(base, '/api/chat', {
      method: 'POST',
      contentType: 'json',
      data: { model, messages: [], keep_alive: 0, stream: false },
      dataType: 'json',
    });
    if (chat.status === 200) return true;

    this.ctx.logger.warn('[ollama] unload %s generate=%s chat=%s', model, generate.status, chat.status);
    return false;
  }

  async resolveBase() {
    let lastErr = null;
    for (const base of this.ollamaBases()) {
      try {
        const models = await this.listLoaded(base);
        return { base, models };
      } catch (err) {
        lastErr = err;
        this.ctx.logger.warn('[ollama] probe %s %s', base, err.message);
      }
    }
    const wrap = new Error('无法连接本机 Ollama，请确认服务仍在运行');
    wrap.status = 502;
    wrap.cause = lastErr;
    throw wrap;
  }

  /**
   * 卸载当前已加载模型以释放显存。只发 keep_alive=0，不停止 Ollama 进程。
   */
  async unloadLoadedModels() {
    const { base, models } = await this.resolveBase();
    const loaded = [ ...new Set(models.map(modelName).filter(Boolean)) ];
    const vramBefore = vramOf(models);

    if (!loaded.length) {
      return {
        status: 'idle',
        unloaded: [],
        remaining: [],
        vram_before: 0,
        vram_after: 0,
        ollama_running: true,
      };
    }

    const failed = [];
    for (const model of loaded) {
      const ok = await this.unloadModel(base, model);
      if (!ok) failed.push(model);
    }

    const remainingModels = await this.listLoaded(base).catch(() => []);
    const remaining = [ ...new Set(remainingModels.map(modelName).filter(Boolean)) ];
    const vramAfter = vramOf(remainingModels);
    const unloaded = loaded.filter(name => !remaining.includes(name));

    if (failed.length && remaining.length) {
      const err = new Error(`未能卸载：${failed.join('、')}`);
      err.status = 502;
      throw err;
    }

    return {
      status: remaining.length ? 'partial' : 'unloaded',
      unloaded,
      remaining,
      vram_before: vramBefore,
      vram_after: vramAfter,
      ollama_running: true,
    };
  }
}

module.exports = OllamaService;
