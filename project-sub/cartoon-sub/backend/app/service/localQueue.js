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
    const taskIds = [ ...new Set(rows.map(row => Number(row.task_id)).filter(id => id > 0)) ];
    const tasks = taskIds.length
      ? await this.ctx.model.Task.findAll({
        where: { id: taskIds },
        attributes: [ 'id', 'shot_id', 'kind' ],
      })
      : [];
    const taskById = new Map(tasks.map(task => [ Number(task.id), task ]));
    const shotIds = [ ...new Set([
      ...rows.map(row => Number(row.shot_id)).filter(id => id > 0),
      ...tasks.map(task => Number(task.shot_id)).filter(id => id > 0),
    ]) ];
    const shots = shotIds.length
      ? await this.ctx.model.Shot.findAll({
        where: { id: shotIds },
        attributes: [ 'id', 'shot_code' ],
      })
      : [];
    const codeOf = new Map(shots.map(shot => [ Number(shot.id), shot.shot_code || `镜头 ${shot.id}` ]));
    const kindText = {
      image: '生图',
      video: '生视频',
      i2v: '生视频',
      t2v: '生视频',
      refmod: '图生视频',
    };
    return {
      items: rows.map(row => {
        const task = taskById.get(Number(row.task_id));
        const shotId = Number(row.shot_id) || Number(task?.shot_id) || 0;
        const code = codeOf.get(shotId) || '';
        const work = String(row.detail || row.content || kindText[task?.kind] || '').trim();
        const focus = [ code, work ].filter(Boolean).join(' · ');
        return {
          ...row,
          shot_code: code,
          focus: focus || '不针对某一镜',
          project_name: names.get(Number(row.project_id)) || (row.project_id ? `项目 ${row.project_id}` : '未归属项目'),
        };
      }),
    };
  }

  async reclaimRunning() {
    const { Op } = this.app.Sequelize;
    const gate = require('../lib/localGate');
    if (gate.peek(this.app).running) return;
    const task = await this.ctx.model.Task.findOne({
      where: {
        status: { [Op.in]: OPEN },
        prompt_id: { [Op.and]: [ { [Op.ne]: null }, { [Op.ne]: '' } ] },
      },
      order: [[ 'id', 'ASC' ]],
    });
    if (!task) return;
    gate.hold(this.app, {
      projectId: task.project_id,
      chainId: task.take_id ? `director:${task.take_id}` : `task:${task.id}`,
      chainLabel: task.take_id ? '导演台' : '本地任务',
      content: task.take_id ? '图生视频' : '',
      taskId: task.id,
    });
  }

  async pump() {
    const gate = require('../lib/localGate');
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
