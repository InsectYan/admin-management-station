'use strict';

const Service = require('egg').Service;
const gate = require('../lib/localGate');

const OPEN = [ 'pending', 'queued', 'running', 'saving' ];

class LocalQueueService extends Service {
  async acquire(fields) {
    return gate.acquire(this.app, fields || {});
  }

  release(ticket) {
    gate.release(this.app, ticket);
  }

  attach(ticket, taskId) {
    gate.attachTask(this.app, ticket, taskId);
  }

  releaseTask(taskId) {
    gate.releaseTask(this.app, taskId);
  }

  async cancelChain(chainId) {
    await gate.cancelChain(this.app, chainId);
  }

  async cancelProject(projectId) {
    await gate.cancelProject(this.app, projectId);
  }

  async cancelAll() {
    await gate.cancelAll(this.app);
  }

  async list() {
    const rows = gate.snapshot(this.app);
    const ids = [ ...new Set(rows.map(row => Number(row.project_id)).filter(id => id > 0)) ];
    const projects = ids.length
      ? await this.ctx.model.Project.findAll({ where: { id: ids }, attributes: [ 'id', 'name' ] })
      : [];
    const names = new Map(projects.map(item => [ Number(item.id), item.name || '' ]));
    return {
      items: rows.map(row => ({
        ...row,
        project_name: names.get(Number(row.project_id)) || (row.project_id ? `项目 ${row.project_id}` : '未归属项目'),
      })),
    };
  }

  async pump() {
    const { running } = gate.peek(this.app);
    if (!running?.taskId || running.settled) return;
    const task = await this.ctx.model.Task.findByPk(running.taskId);
    if (!task || !OPEN.includes(task.status)) {
      this.release(running);
      return;
    }
    const queue = await this.ctx.service.generate.comfyQueue();
    await this.ctx.service.generate.settleTask(task, queue);
    const fresh = await this.ctx.model.Task.findByPk(running.taskId);
    if (!fresh || !OPEN.includes(fresh.status)) this.release(running);
  }
}

module.exports = LocalQueueService;
