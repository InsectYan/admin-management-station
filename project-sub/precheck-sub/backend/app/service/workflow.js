'use strict';

const Service = require('egg').Service;
const { parseApiWorkflow } = require('../lib/workflowParse');
const { buildSupplies } = require('../lib/supplyCatalog');
const { H3_TEMPLATES } = require('../lib/h3Templates');
const { ZIMAGE_TEMPLATES } = require('../lib/zImageTemplates');
const { QWEN21_TEMPLATES } = require('../lib/qwen21Templates');
const { QWEN_EDIT_TEMPLATES } = require('../lib/qwenEditTemplates');
const { IMAGE_CATALOG_TEMPLATES } = require('../lib/imageCatalogTemplates');
const { CAPTION_TEMPLATES, CAPTION_RENAMES, patchCaptionGraph } = require('../lib/captionTemplates');
const { DIRECTOR_TEMPLATES, DIRECTOR_RENAMES } = require('../lib/directorTemplates');
const { SCALES } = require('../lib/dualSample');

function dualScaleOf(value) {
  const scale = Number(value);
  return SCALES.has(scale) ? scale : 2;
}

class WorkflowService extends Service {
  async ensureTemplates() {
    for (const [ from, to ] of Object.entries({ ...CAPTION_RENAMES, ...DIRECTOR_RENAMES })) {
      const previous = await this.ctx.model.Workflow.findOne({ where: { name: from } });
      if (!previous) continue;
      const taken = await this.ctx.model.Workflow.findOne({ where: { name: to } });
      if (!taken) await previous.update({ name: to });
    }
    for (const item of [ ...H3_TEMPLATES, ...ZIMAGE_TEMPLATES, ...QWEN21_TEMPLATES, ...QWEN_EDIT_TEMPLATES, ...IMAGE_CATALOG_TEMPLATES, ...CAPTION_TEMPLATES, ...DIRECTOR_TEMPLATES ]) {
      const parsed = parseApiWorkflow(item.api_json);
      const existing = await this.ctx.model.Workflow.findOne({ where: { name: item.name } });
      const fields = {
        name: item.name,
        category: item.category,
        line: item.line || 'standard',
        api_json: item.api_json,
        required_nodes: parsed.required_nodes,
        required_models: parsed.required_models,
        suggested_vram_gb: item.suggested_vram_gb,
      };
      if (!existing) {
        await this.ctx.model.Workflow.create(fields);
        continue;
      }
      const sameNodes = JSON.stringify(existing.required_nodes) === JSON.stringify(parsed.required_nodes);
      const sameModels = JSON.stringify(existing.required_models) === JSON.stringify(parsed.required_models);
      const sameMeta = existing.category === item.category
        && existing.suggested_vram_gb === item.suggested_vram_gb
        && (existing.line || 'standard') === (item.line || 'standard');
      const graphStale = item.line === 'director' && JSON.stringify(existing.api_json) !== JSON.stringify(item.api_json);
      if (!sameNodes || !sameModels || !sameMeta || graphStale) await existing.update(fields);
      if (CAPTION_TEMPLATES.some(template => template.name === item.name)) {
        const patched = patchCaptionGraph(existing.api_json);
        if (JSON.stringify(patched) !== JSON.stringify(existing.api_json)) {
          await existing.update({ api_json: patched });
        }
      }
    }
  }

  async list() {
    const rows = await this.ctx.model.Workflow.findAll({
      order: [[ 'id', 'DESC' ]],
      attributes: { exclude: [ 'api_json' ] },
    });
    return rows;
  }

  async show(id) {
    const row = await this.ctx.model.Workflow.findByPk(id);
    if (!row) this.ctx.throw(404, '工作流不存在');
    return row;
  }

  async visualStyles() {
    const cache = this.app.visualStyleCache;
    if (cache?.payload && Date.now() - cache.at < 60000) return cache.payload;
    const base = String(this.config.cartoonApi?.baseUrl || 'http://host.docker.internal:5205').replace(/\/$/, '');
    let body = {};
    try {
      const res = await fetch(`${base}/api/meta`, { signal: AbortSignal.timeout(8000) });
      body = await res.json();
    } catch (err) {
      if (cache?.payload) return cache.payload;
      this.ctx.throw(502, `读不到画风：${err.message}`);
    }
    const rows = Array.isArray(body?.data?.visual_styles) ? body.data.visual_styles : [];
    const styles = rows
      .filter(item => item?.value && item.group !== '兼容旧项')
      .map(item => ({
        value: item.value,
        name: item.name || item.label || item.value,
        note: item.note || '',
        prompt: item.prompt || '',
        group: item.group || '其他',
      }));
    const classes = (Array.isArray(body?.data?.style_classes) ? body.data.style_classes : [])
      .map(item => ({
        key: String(item.key || item.name || '').trim(),
        name: String(item.name || item.key || '').trim(),
        options: (Array.isArray(item.options) ? item.options : [])
          .filter(option => option?.value)
          .map(option => ({
            value: option.value,
            name: option.name || option.label || option.value,
            note: option.note || '',
            prompt: option.prompt || '',
          })),
      }))
      .filter(item => item.key && item.name && item.options.length);
    const payload = { styles, classes };
    this.app.visualStyleCache = { at: Date.now(), payload };
    return payload;
  }

  async create(payload) {
    let parsed;
    try {
      parsed = parseApiWorkflow(payload.api_json);
    } catch (err) {
      this.ctx.throw(err.status || 400, err.message);
    }
    return this.ctx.model.Workflow.create({
      name: payload.name,
      category: payload.category || 'text_to_image',
      api_json: payload.api_json,
      required_nodes: parsed.required_nodes,
      required_models: parsed.required_models,
      suggested_vram_gb: payload.suggested_vram_gb || null,
      prompt_rule: payload.prompt_rule == null ? null : String(payload.prompt_rule),
      dual_sample: Boolean(payload.dual_sample),
      dual_scale: dualScaleOf(payload.dual_scale),
    });
  }

  async update(id, payload) {
    const row = await this.show(id);
    const apiJson = payload.api_json || row.api_json;
    let parsed;
    try {
      parsed = parseApiWorkflow(apiJson);
    } catch (err) {
      this.ctx.throw(err.status || 400, err.message);
    }
    await row.update({
      name: payload.name || row.name,
      category: payload.category || row.category,
      api_json: apiJson,
      required_nodes: parsed.required_nodes,
      required_models: parsed.required_models,
      suggested_vram_gb: payload.suggested_vram_gb === undefined ? row.suggested_vram_gb : payload.suggested_vram_gb,
      prompt_rule: payload.prompt_rule === undefined ? row.prompt_rule : String(payload.prompt_rule || ''),
      dual_sample: payload.dual_sample === undefined ? row.dual_sample : Boolean(payload.dual_sample),
      dual_scale: payload.dual_scale === undefined ? row.dual_scale : dualScaleOf(payload.dual_scale),
    });
    return row.reload();
  }

  async dependencies(id, runtimeId) {
    const workflow = await this.show(id);
    const runtime = runtimeId
      ? await this.ctx.model.Runtime.findByPk(runtimeId)
      : await this.ctx.model.Runtime.findOne({ order: [[ 'id', 'ASC' ]] });
    if (!runtime) this.ctx.throw(404, '没有登记运行时');
    const snapshot = await this.ctx.service.probe.inspect(runtime.base_url, runtime.expected_version);
    let requiredNodes = workflow.required_nodes;
    let requiredModels = workflow.required_models;
    try {
      const parsed = parseApiWorkflow(workflow.api_json);
      requiredNodes = parsed.required_nodes;
      requiredModels = parsed.required_models;
    } catch {
      /* 库里的旧记录继续用已保存的依赖 */
    }
    const diff = this.ctx.service.probe.diff(
      snapshot,
      requiredNodes,
      requiredModels,
      workflow.suggested_vram_gb,
    );
    const supplies = snapshot.online
      ? buildSupplies({
        missingNodes: diff.missing_nodes,
        requiredModels,
        installedModels: snapshot.models || [],
      })
      : { note: '', plugins: [], families: [], loose: [] };
    return {
      workflow_id: workflow.id,
      runtime_id: runtime.id,
      online: snapshot.online,
      version: snapshot.version,
      version_ok: snapshot.version_ok,
      error: snapshot.error,
      ...diff,
      supplies,
    };
  }
}

module.exports = WorkflowService;
