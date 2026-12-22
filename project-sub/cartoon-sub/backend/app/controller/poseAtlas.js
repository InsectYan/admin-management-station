'use strict';

const fs = require('fs');
const path = require('path');
const Controller = require('egg').Controller;
const { fail } = require('../lib/httpError');

function ok(ctx, data) {
  ctx.body = { code: 0, message: 'ok', data };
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
