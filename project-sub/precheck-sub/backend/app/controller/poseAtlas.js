'use strict';

const fs = require('fs');
const path = require('path');
const Controller = require('egg').Controller;

function ok(ctx, data) {
  ctx.body = { code: 0, message: 'ok', data };
}

function fail(ctx, err) {
  const status = err.status || 500;
  ctx.status = status;
  ctx.body = { code: status, message: err.message || '动作参考读取失败', data: null };
}

class PoseAtlasController extends Controller {
  async index() {
    try {
      ok(this.ctx, this.ctx.service.poseAtlas.catalog());
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async thumb() {
    await this.send('thumb');
  }

  async file() {
    await this.send('full');
  }

  async send(kind) {
    try {
      const absolute = this.ctx.service.poseAtlas.imagePath(this.ctx.params.poseId, this.ctx.params.angle, kind);
      const ext = path.extname(absolute).toLowerCase();
      this.ctx.type = ext === '.jpg' || ext === '.jpeg' ? 'jpeg' : (ext === '.webp' ? 'webp' : 'png');
      this.ctx.body = fs.createReadStream(absolute);
    } catch (err) {
      fail(this.ctx, err);
    }
  }
}

module.exports = PoseAtlasController;
