'use strict';

const Controller = require('egg').Controller;
const { describeCallInputs } = require('../lib/workflowInputs');

function ok(ctx, data) {
  ctx.body = { code: 0, message: 'ok', data };
}

class WorkflowController extends Controller {
  async index() {
    ok(this.ctx, await this.ctx.service.workflow.list());
  }

  async show() {
    try {
      const row = await this.ctx.service.workflow.show(this.ctx.params.id);
      const data = row.get({ plain: true });
      data.call_inputs = describeCallInputs(data.api_json);
      ok(this.ctx, data);
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async create() {
    const body = this.ctx.request.body || {};
    if (!body.name || !body.api_json) {
      this.ctx.status = 400;
      this.ctx.body = { code: 400, message: '需要 name 和 api_json', data: null };
      return;
    }
    try {
      ok(this.ctx, await this.ctx.service.workflow.create(body));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async update() {
    const body = this.ctx.request.body || {};
    if (!body.api_json) {
      this.ctx.status = 400;
      this.ctx.body = { code: 400, message: '需要 api_json', data: null };
      return;
    }
    try {
      ok(this.ctx, await this.ctx.service.workflow.update(this.ctx.params.id, body));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async dependencies() {
    try {
      ok(this.ctx, await this.ctx.service.workflow.dependencies(
        this.ctx.params.id,
        this.ctx.query.runtime_id,
      ));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async inspect() {
    const body = this.ctx.request.body || {};
    if (!body.api_json) {
      this.ctx.status = 400;
      this.ctx.body = { code: 400, message: '需要 api_json', data: null };
      return;
    }
    try {
      ok(this.ctx, await this.ctx.service.workflowPreview.inspect(body.api_json));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async fields() {
    const body = this.ctx.request.body || {};
    if (!body.api_json) {
      this.ctx.status = 400;
      this.ctx.body = { code: 400, message: '需要 api_json', data: null };
      return;
    }
    try {
      ok(this.ctx, await this.ctx.service.workflowPreview.fields(body.api_json));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async bind() {
    try {
      ok(this.ctx, await this.ctx.service.workflowPreview.bind(this.ctx.params.id, this.ctx.request.body || {}));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async visualStyles() {
    try {
      ok(this.ctx, await this.ctx.service.workflow.visualStyles());
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async startPreview() {
    await this.queuePreview(this.ctx.params.id);
  }

  async startDraftPreview() {
    const body = this.ctx.request.body || {};
    try {
      if (!body.api_json) this.ctx.throw(400, '需要 api_json');
      ok(this.ctx, await this.ctx.service.workflowPreview.start({
        workflowId: null,
        draftKey: this.ctx.params.key,
        apiJson: body.api_json,
        values: body.values || [],
        refmodIds: body.refmod_ids || [],
        refImages: body.ref_images || [],
        batch: body.batch,
        seeds: body.seeds || [],
        stylePrompt: body.style_prompt || '',
        outputName: body.output_name || '',
        styleNames: body.style_names || [],
        dualSample: body.dual_sample,
        dualScale: body.dual_scale,
        director: body.director || null,
        poseId: body.pose_id,
        poseAngle: body.pose_angle,
      }));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async queuePreview(workflowId) {
    const body = this.ctx.request.body || {};
    try {
      const saved = await this.ctx.service.workflow.show(workflowId);
      const apiJson = body.api_json || saved.api_json;
      ok(this.ctx, await this.ctx.service.workflowPreview.start({
        workflowId,
        draftKey: null,
        apiJson,
        values: body.values || [],
        refmodIds: body.refmod_ids || [],
        refImages: body.ref_images || [],
        batch: body.batch,
        seeds: body.seeds || [],
        stylePrompt: body.style_prompt || '',
        outputName: body.output_name || '',
        styleNames: body.style_names || [],
        dualSample: body.dual_sample,
        dualScale: body.dual_scale,
        director: body.director || null,
        poseId: body.pose_id,
        poseAngle: body.pose_angle,
      }));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async stopPreview() {
    try {
      ok(this.ctx, await this.ctx.service.workflowPreview.stop(this.ctx.params.id, null));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async stopDraftPreview() {
    try {
      ok(this.ctx, await this.ctx.service.workflowPreview.stop(null, this.ctx.params.key));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async previewStatus() {
    try {
      ok(this.ctx, await this.ctx.service.workflowPreview.read(this.ctx.params.id, null));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async draftStatus() {
    try {
      ok(this.ctx, await this.ctx.service.workflowPreview.read(null, this.ctx.params.key));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async previewOption() {
    try {
      await this.ctx.service.workflowPreview.sendOption(this.ctx.params.id, null, this.ctx.query.run, this.ctx.query.file);
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async draftOption() {
    try {
      await this.ctx.service.workflowPreview.sendOption(null, this.ctx.params.key, this.ctx.query.run, this.ctx.query.file);
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async previewFile() {
    try {
      await this.ctx.service.workflowPreview.sendFile(this.ctx.params.id, null, this.ctx.query.run);
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async previewFrames() {
    try {
      await this.ctx.service.workflowPreview.sendFrames(this.ctx.params.id, null, this.ctx.query.run);
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async draftFrames() {
    try {
      await this.ctx.service.workflowPreview.sendFrames(null, this.ctx.params.key, this.ctx.query.run);
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async draftFile() {
    try {
      await this.ctx.service.workflowPreview.sendFile(null, this.ctx.params.key, this.ctx.query.run);
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async clearPreview() {
    try {
      ok(this.ctx, await this.ctx.service.workflowPreview.clearRuns(this.ctx.params.id, null));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async clearDraftPreview() {
    try {
      ok(this.ctx, await this.ctx.service.workflowPreview.clearRuns(null, this.ctx.params.key));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async removePreview() {
    try {
      ok(this.ctx, await this.ctx.service.workflowPreview.removeRun(this.ctx.params.id, null, this.ctx.params.runId));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async comfyProgress() {
    const raw = String(this.ctx.query.prompt_id || '');
    const ids = raw.split(',').map(item => item.trim()).filter(id => /^[0-9a-f-]{8,64}$/i.test(id)).slice(0, 20);
    try {
      ok(this.ctx, await this.ctx.service.workflowPreview.progress(ids));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }

  async removeDraftPreview() {
    try {
      ok(this.ctx, await this.ctx.service.workflowPreview.removeRun(null, this.ctx.params.key, this.ctx.params.runId));
    } catch (err) {
      this.ctx.status = err.status || 500;
      this.ctx.body = { code: this.ctx.status, message: err.message, data: null };
    }
  }
}

module.exports = WorkflowController;
