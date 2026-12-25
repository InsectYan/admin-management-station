'use strict';

const Service = require('egg').Service;

const OCCUPIED_TORCH = 256 * 1024 * 1024;
const LOW_VRAM_FREE = 2 * 1024 * 1024 * 1024;

function normalizeBase(url) {
  return String(url || '')
    .trim()
    .replace(/\/$/, '');
}

function deviceUsage(stats) {
  const devices = Array.isArray(stats?.devices) ? stats.devices : [];
  let vramUsed = 0;
  let vramFree = 0;
  let torchUsed = 0;
  for (const device of devices) {
    const total = Number(device?.vram_total) || 0;
    const free = Number(device?.vram_free) || 0;
    vramUsed += Math.max(0, total - free);
    vramFree += Math.max(0, free);
    if (device?.torch_vram_total != null || device?.torch_vram_free != null) {
      const torchTotal = Number(device.torch_vram_total) || 0;
      const torchFree = Number(device.torch_vram_free) || 0;
      torchUsed += Math.max(0, torchTotal - torchFree);
    }
  }
  return { vramUsed, vramFree, torchUsed };
}

function queueBusy(queue) {
  const running = Array.isArray(queue?.queue_running) ? queue.queue_running.length : 0;
  const pending = Array.isArray(queue?.queue_pending) ? queue.queue_pending.length : 0;
  return running + pending;
}

class ComfyService extends Service {
  comfyBases() {
    const configured = normalizeBase(this.config.comfy?.baseUrl || 'http://127.0.0.1:8188');
    const bases = [];
    if (/127\.0\.0\.1|localhost/.test(configured)) {
      bases.push(configured.replace(/127\.0\.0\.1|localhost/, 'host.docker.internal'));
    }
    bases.push(configured);
    return [ ...new Set(bases.filter(Boolean)) ];
  }

  timeoutMs() {
    return Number(this.config.comfy?.timeout) || 8000;
  }

  async request(base, path, options = {}) {
    return this.ctx.curl(`${base}${path}`, {
      timeout: options.timeout || this.timeoutMs(),
      ...options,
    });
  }

  async readJson(base, path) {
    const res = await this.request(base, path, {
      method: 'GET',
      dataType: 'json',
      timeout: 4000,
    });
    if (res.status !== 200) {
      const err = new Error(`ComfyUI ${path} HTTP ${res.status}`);
      err.status = 502;
      throw err;
    }
    return res.data;
  }

  async resolveBase() {
    let lastErr = null;
    for (const base of this.comfyBases()) {
      try {
        const stats = await this.readJson(base, '/system_stats');
        return { base, stats };
      } catch (err) {
        lastErr = err;
        this.ctx.logger.warn('[comfy] probe %s %s', base, err.message);
      }
    }
    const wrap = new Error('无法连接本机 ComfyUI');
    wrap.status = 502;
    wrap.cause = lastErr;
    throw wrap;
  }

  occupancyOf(stats, queue) {
    const usage = deviceUsage(stats);
    const busy = queueBusy(queue);
    const occupied = busy > 0
      || usage.torchUsed >= OCCUPIED_TORCH
      || (usage.vramFree > 0 && usage.vramFree < LOW_VRAM_FREE);
    return {
      occupied,
      busy,
      vram_used: usage.vramUsed,
      vram_free: usage.vramFree,
      torch_used: usage.torchUsed,
    };
  }

  /**
   * 探测 ComfyUI 显存占用；有占用则卸载模型并释放显存，不停止 ComfyUI 进程。
   */
  async releaseIfOccupied() {
    let resolved;
    try {
      resolved = await this.resolveBase();
    } catch (err) {
      this.ctx.logger.warn('[comfy] skip release %s', err.message);
      return {
        status: 'unavailable',
        occupied: false,
        reachable: false,
        vram_before: 0,
        vram_after: 0,
        torch_before: 0,
        torch_after: 0,
      };
    }

    const { base } = resolved;
    const queue = await this.readJson(base, '/queue').catch(() => null);
    const before = this.occupancyOf(resolved.stats, queue);
    if (!before.occupied) {
      return {
        status: 'idle',
        occupied: false,
        reachable: true,
        busy: before.busy,
        vram_before: before.vram_used,
        vram_after: before.vram_used,
        vram_free_before: before.vram_free,
        vram_free_after: before.vram_free,
        torch_before: before.torch_used,
        torch_after: before.torch_used,
      };
    }

    const freed = await this.request(base, '/free', {
      method: 'POST',
      contentType: 'json',
      data: { unload_models: true, free_memory: true },
      dataType: 'json',
    });
    if (freed.status !== 200) {
      const err = new Error(`ComfyUI /free HTTP ${freed.status}`);
      err.status = 502;
      throw err;
    }

    await new Promise(resolve => setTimeout(resolve, 400));
    const statsAfter = await this.readJson(base, '/system_stats').catch(() => resolved.stats);
    const queueAfter = await this.readJson(base, '/queue').catch(() => queue);
    const after = this.occupancyOf(statsAfter, queueAfter);
    return {
      status: after.occupied ? 'partial' : 'unloaded',
      occupied: after.occupied,
      reachable: true,
      busy: after.busy,
      vram_before: before.vram_used,
      vram_after: after.vram_used,
      vram_free_before: before.vram_free,
      vram_free_after: after.vram_free,
      torch_before: before.torch_used,
      torch_after: after.torch_used,
    };
  }
}

module.exports = ComfyService;
