'use strict';

const Controller = require('egg').Controller;

class OllamaController extends Controller {
  /** POST /api/ollama/unload — 卸载 Ollama 已加载模型，并释放 ComfyUI 占用的显存 */
  async unload() {
    try {
      const data = await this.service.vram.release();
      this.ctx.body = { code: 0, message: 'ok', data };
    } catch (err) {
      const status = Number(err.status);
      this.ctx.status = (status >= 400 && status < 600) ? status : 502;
      this.ctx.body = {
        code: this.ctx.status,
        message: err.message || '释放显存失败',
        data: null,
      };
    }
  }
}

module.exports = OllamaController;
