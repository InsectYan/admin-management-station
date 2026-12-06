'use strict';

const Service = require('egg').Service;
const { allowedFolder, modelTree } = require('../lib/modelTree');

async function readNode(url) {
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(4000) });
  } catch (err) {
    const error = new Error(err.message || '无法连接 ComfyUI');
    error.status = 502;
    throw error;
  }
  if (response.status === 404) return null;
  if (!response.ok) {
    const error = new Error(`${url} -> ${response.status}`);
    error.status = 502;
    throw error;
  }
  return response.json();
}

async function readJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
  if (!response.ok) {
    const error = new Error(`${url} -> ${response.status}`);
    error.status = 502;
    throw error;
  }
  return response.json();
}

class ModelCatalogService extends Service {
  async list(folder) {
    if (!allowedFolder(folder)) this.ctx.throw(400, '不支持的模型目录');
    const runtime = await this.ctx.model.Runtime.findOne({ order: [[ 'id', 'ASC' ]] });
    if (!runtime) this.ctx.throw(404, '没有登记运行时');
    const base = String(runtime.base_url || '').replace(/\/$/, '');
    try {
      const list = await readJson(`${base}/models/${encodeURIComponent(folder)}`);
      const names = Array.isArray(list) ? list.map(item => String(item)) : [];
      return {
        folder,
        online: true,
        names,
        tree: modelTree(names),
      };
    } catch (err) {
      return {
        folder,
        online: false,
        names: [],
        tree: [],
        error: err.message || '无法连接 ComfyUI',
      };
    }
  }

  async widgets(types) {
    const names = [ ...new Set((types || []).map(item => String(item || '').trim()).filter(item => /^[A-Za-z0-9_]+$/.test(item))) ].slice(0, 12);
    const runtime = await this.ctx.model.Runtime.findOne({ order: [[ 'id', 'ASC' ]] });
    if (!runtime) this.ctx.throw(404, '没有登记运行时');
    const base = String(runtime.base_url || '').replace(/\/$/, '');
    const nodes = {};
    let online = true;
    let error = '';
    await Promise.all(names.map(async name => {
      try {
        const info = await readNode(`${base}/object_info/${encodeURIComponent(name)}`);
        nodes[name] = info ? comboInputs(info[name]) : {};
      } catch (err) {
        online = false;
        error = err.message || '无法连接 ComfyUI';
        nodes[name] = {};
      }
    }));
    return { online, nodes, error };
  }
}

const WIDGET_KEYS = new Set([ 'sampler_name', 'scheduler', 'sampler' ]);

function comboNames(value) {
  if (!Array.isArray(value) || !value.length) return [];
  const classic = Array.isArray(value[0]) ? value[0] : null;
  const modern = value[0] === 'COMBO' && Array.isArray(value[1]?.options) ? value[1].options : null;
  return (classic || modern || []).filter(item => typeof item === 'string' && item);
}

function comboInputs(nodeInfo) {
  const out = {};
  const input = nodeInfo?.input || {};
  [ 'required', 'optional' ].forEach(group => {
    Object.entries(input[group] || {}).forEach(([ key, value ]) => {
      if (!WIDGET_KEYS.has(key)) return;
      const names = comboNames(value);
      if (names.length) out[key] = names;
    });
  });
  return out;
}

module.exports = ModelCatalogService;
