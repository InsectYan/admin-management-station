'use strict';

const fs = require('fs');
const path = require('path');
const Controller = require('egg').Controller;

function ok(ctx, data) {
  ctx.body = { code: 0, message: 'ok', data };
}
const { fail } = require('../lib/httpError');

class LibraryController extends Controller {
  async assets() {
    try {
      ok(this.ctx, await this.ctx.service.library.assets(this.ctx.params.kind || '', this.ctx.query || {}));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async batches() {
    try {
      ok(this.ctx, await this.ctx.service.library.batches());
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async reviews() {
    try {
      ok(this.ctx, await this.ctx.service.library.reviews());
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async review() {
    try {
      ok(this.ctx, await this.ctx.service.library.review(this.ctx.params.id));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async versions() {
    try {
      ok(this.ctx, await this.ctx.service.library.versions());
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async exports() {
    try {
      ok(this.ctx, await this.ctx.service.library.exports());
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async createShared() {
    try {
      ok(this.ctx, await this.ctx.service.library.createShared(this.ctx.request.body || {}));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async updateShared() {
    try {
      ok(this.ctx, await this.ctx.service.library.updateShared(this.ctx.params.id, this.ctx.request.body || {}));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async setVisibility() {
    try {
      ok(this.ctx, await this.ctx.service.library.setVisibility(this.ctx.params.id, this.ctx.request.body || {}));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async bindShared() {
    try {
      ok(this.ctx, await this.ctx.service.library.bindShared(this.ctx.params.id, this.ctx.request.body || {}));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async setSharedVisibility() {
    try {
      ok(this.ctx, await this.ctx.service.library.setSharedVisibility(this.ctx.params.id, this.ctx.request.body || {}));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async syncProjects() {
    try {
      const body = this.ctx.request.body || {};
      ok(this.ctx, await this.ctx.service.library.syncProjects(this.ctx.params.id, body.links || body.project_ids));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async syncAssetProjects() {
    try {
      const body = this.ctx.request.body || {};
      ok(this.ctx, await this.ctx.service.library.syncAssetProjects(this.ctx.params.id, body.links || body.project_ids));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async saveImage() {
    try {
      ok(this.ctx, await this.ctx.service.library.saveImage(this.ctx.request.body || {}));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async image() {
    try {
      const absolute = this.ctx.service.library.imagePath(this.ctx.params.name);
      const ext = path.extname(absolute).toLowerCase();
      this.ctx.type = ext === '.jpg' || ext === '.jpeg' ? 'jpeg' : (ext === '.webp' ? 'webp' : 'png');
      this.ctx.body = fs.createReadStream(absolute);
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async linkShared() {
    try {
      ok(this.ctx, await this.ctx.service.library.linkShared(this.ctx.params.id, this.ctx.request.body || {}));
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async outputs() {
    try {
      ok(this.ctx, await this.ctx.service.library.outputs());
    } catch (err) {
      fail(this.ctx, err);
    }
  }

  async output() {
    try {
      ok(this.ctx, await this.ctx.service.library.output(this.ctx.params.id));
    } catch (err) {
      fail(this.ctx, err);
    }
  }
}

module.exports = LibraryController;
