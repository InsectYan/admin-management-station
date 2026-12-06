'use strict';

const Controller = require('egg').Controller;
const { fail } = require('../lib/httpError');

function ok(ctx, data) {
  ctx.body = { code: 0, message: 'ok', data };
}

class DirectorController extends Controller {
  async index() {
    try {
      ok(this.ctx, await this.ctx.service.director.list(this.ctx.params.id));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async candidates() {
    try {
      ok(this.ctx, await this.ctx.service.director.candidates(this.ctx.params.id, this.ctx.query.import_id));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async create() {
    try {
      ok(this.ctx, await this.ctx.service.director.save(this.ctx.params.id, this.ctx.request.body || {}));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async update() {
    try {
      const take = await this.ctx.model.DirectorTake.findByPk(this.ctx.params.id);
      if (!take) this.ctx.throw(404, '导演台组合不存在');
      ok(this.ctx, await this.ctx.service.director.save(take.project_id, this.ctx.request.body || {}, take.id));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async generate() {
    try {
      ok(this.ctx, await this.ctx.service.director.generate(this.ctx.params.id));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async stop() {
    try {
      ok(this.ctx, await this.ctx.service.director.stop(this.ctx.params.id));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async remove() {
    try {
      ok(this.ctx, await this.ctx.service.director.remove(this.ctx.params.id));
    } catch (err) {
      fail(this.ctx, err);
    }
  }
}

module.exports = DirectorController;
