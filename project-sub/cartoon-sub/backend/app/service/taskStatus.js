'use strict';

const Service = require('egg').Service;
const { listAll } = require('../lib/activeRuns');

const OPEN = [ 'pending', 'queued', 'running', 'saving' ];
const VIDEO_KINDS = new Set([ 'video', 'i2v', 't2v', 'refmod' ]);

function readBrief(value) {
  if (!value) return {};
  if (typeof value === 'object') return value;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function rowOf(fields) {
  return {
    key: fields.key,
    kind: fields.kind,
    work: fields.work || fields.kind,
    project_id: Number(fields.project_id) || 0,
    shot_id: Number(fields.shot_id) || 0,
    import_id: Number(fields.import_id) || 0,
    task_id: Number(fields.task_id) || 0,
    take_id: Number(fields.take_id) || 0,
    card_id: Number(fields.card_id) || 0,
    job_id: Number(fields.job_id) || 0,
    run_id: Number(fields.run_id) || 0,
    target_id: Number(fields.target_id) || 0,
    status: fields.status || 'running',
    done: Number(fields.done) || 0,
    total: Number(fields.total) || 0,
    side: fields.side || '',
    progress_percent: Number(fields.progress_percent) || 0,
    progress_value: Number(fields.progress_value) || 0,
    progress_max: Number(fields.progress_max) || 0,
    phase: fields.phase || '',
    node: fields.node || '',
    queue_ahead: Number(fields.queue_ahead) || 0,
    data_seq: Number(fields.data_seq) || 0,
    data_kind: fields.data_kind || '',
    message: fields.message || '',
    chars: Number(fields.chars) || 0,
    chars_per_sec: Number(fields.chars_per_sec) || 0,
    started_at: Number(fields.started_at) || 0,
    label: fields.label || '',
    run_kind: fields.run_kind || '',
  };
}

function taskWork(task, brief) {
  if (brief.part === 'start') return 'frame-start';
  if (brief.part === 'end') return 'frame-end';
  if (VIDEO_KINDS.has(task.kind) || brief.part === 'video') return 'video';
  return 'image';
}

function applyLive(row, view) {
  if (!view || typeof view !== 'object') return row;
  row.phase = view.phase || row.phase;
  row.node = view.node ? String(view.node) : row.node;
  row.queue_ahead = Number(view.queue_ahead) || 0;
  row.progress_value = Number(view.progress_value) || 0;
  row.progress_max = Number(view.progress_max) || 0;
  if (row.progress_max > 0) {
    row.progress_percent = Math.min(99, Math.round((row.progress_value / row.progress_max) * 100));
  } else if (Number(view.progress_percent)) {
    row.progress_percent = Math.min(99, Math.max(0, Math.round(Number(view.progress_percent))));
  }
  const director = view.director || {};
  const segment = Number(director.segment) || 0;
  const total = Number(director.segment_total) || 0;
  if (segment && total) {
    row.done = segment;
    row.total = total;
  }
  return row;
}

class TaskStatusService extends Service {
  async shotCounts(importIds) {
    const ids = [ ...new Set((importIds || []).map(id => Number(id)).filter(id => id > 0)) ];
    if (!ids.length) return new Map();
    const { fn, col } = this.app.Sequelize;
    const rows = await this.ctx.model.Shot.findAll({
      attributes: [ 'import_id', [ fn('COUNT', col('id')), 'n' ] ],
      where: { import_id: ids },
      group: [ 'import_id' ],
      raw: true,
    });
    return new Map(rows.map(row => [ Number(row.import_id), Number(row.n) || 0 ]));
  }

  async list(query = {}) {
    const projectId = Number(query.project_id) || 0;
    const { Op } = this.app.Sequelize;
    const whereOpen = projectId ? { status: OPEN, project_id: projectId } : { status: OPEN };
    const whereRun = projectId
      ? { status: 'running', project_id: projectId }
      : { status: 'running' };
    const whereEdit = projectId
      ? { status: [ 'queued', 'running' ], project_id: projectId }
      : { status: [ 'queued', 'running' ] };
    const [ tasks, runs, jobs, takes, captions, edits ] = await Promise.all([
      this.ctx.model.Task.findAll({
        where: whereOpen,
        attributes: [ 'id', 'project_id', 'shot_id', 'take_id', 'kind', 'status', 'prompt_id', 'generation_brief' ],
        order: [[ 'id', 'ASC' ]],
      }),
      this.ctx.model.FullRun.findAll({
        where: whereRun,
        attributes: [ 'id', 'project_id', 'import_id', 'status', 'video_done', 'video_total', 'current_node', 'scope', 'data_seq', 'data_kind', 'message' ],
        order: [[ 'id', 'ASC' ]],
      }),
      this.ctx.model.AutoJob.findAll({
        where: whereRun,
        attributes: [ 'id', 'project_id', 'import_id', 'status', 'done', 'total', 'data_seq', 'data_kind' ],
        order: [[ 'id', 'ASC' ]],
      }),
      this.ctx.model.DirectorTake.findAll({
        where: whereOpen,
        attributes: [ 'id', 'project_id', 'import_id', 'task_id', 'status' ],
        order: [[ 'id', 'ASC' ]],
      }),
      this.ctx.model.CaptionCard.findAll({
        where: projectId
          ? { project_id: projectId, status: [ 'running', 'queued' ] }
          : { status: [ 'running', 'queued' ] },
        attributes: [ 'id', 'project_id', 'status', 'progress_percent', 'progress_value', 'progress_max' ],
        order: [[ 'id', 'ASC' ]],
      }),
      this.ctx.model.EditJob.findAll({
        where: whereEdit,
        attributes: [ 'id', 'project_id', 'status', 'progress' ],
        order: [[ 'id', 'ASC' ]],
      }),
    ]);

    const claims = listAll(this.app).filter(claim => !projectId || Number(claim.project_id) === projectId);
    const outlineIds = claims
      .filter(claim => claim.kind === 'outline' || claim.kind === 'script')
      .map(claim => claim.target_id);
    const shotCount = await this.shotCounts(outlineIds);
    const promptIds = tasks
      .filter(task => task.prompt_id && [ 'queued', 'running', 'saving' ].includes(task.status))
      .map(task => task.prompt_id);
    const live = promptIds.length
      ? await this.ctx.service.generate.liveProgress(promptIds).catch(() => ({}))
      : {};

    const running = [];
    for (const task of tasks) {
      const brief = readBrief(task.generation_brief);
      const work = taskWork(task, brief);
      const row = rowOf({
        key: `task:${task.id}`,
        kind: 'task',
        work,
        project_id: task.project_id,
        shot_id: task.shot_id,
        task_id: task.id,
        take_id: task.take_id,
        status: task.status,
        side: work === 'frame-end' ? 'end' : (work === 'frame-start' ? 'start' : ''),
        phase: task.status === 'queued' || task.status === 'pending' ? 'queued' : '',
      });
      running.push(applyLive(row, live[task.prompt_id]));
    }
    for (const job of this.app.frameBoardJobs?.values() || []) {
      if (projectId && Number(job.projectId) !== projectId) continue;
      running.push(rowOf({
        key: `frame-board:${job.projectId}`,
        kind: 'frame-board',
        work: 'frame-board',
        project_id: job.projectId,
        shot_id: job.currentTaskId
          ? (tasks.find(task => Number(task.id) === Number(job.currentTaskId))?.shot_id || 0)
          : 0,
        task_id: job.currentTaskId,
        status: 'running',
        done: job.done,
        total: job.total,
      }));
    }
    for (const claim of claims) {
      const work = claim.kind === 'generate'
        ? (claim.task_kind === 'video' ? 'video' : 'image')
        : claim.kind;
      const importId = claim.kind === 'script' || claim.kind === 'outline' ? claim.target_id : 0;
      running.push(rowOf({
        key: `claim:${claim.kind}:${claim.project_id}:${claim.target_id}`,
        kind: 'claim',
        work: claim.kind === 'frame-board' ? 'frame-board' : work,
        project_id: claim.project_id,
        shot_id: claim.kind === 'generate' ? claim.target_id : 0,
        import_id: importId,
        target_id: claim.target_id,
        status: 'running',
        done: importId ? (shotCount.get(Number(importId)) || 0) : 0,
        chars: claim.chars,
        chars_per_sec: claim.chars_per_sec,
        started_at: claim.started_at,
        label: claim.label,
        run_kind: claim.kind,
      }));
    }
    for (const run of runs) {
      const note = run.scope === 'note';
      running.push(rowOf({
        key: `${note ? 'note' : 'run'}:${run.id}`,
        kind: note ? 'note' : 'run',
        work: run.current_node || (note ? 'note' : 'run'),
        project_id: run.project_id,
        import_id: run.import_id,
        run_id: run.id,
        status: run.status,
        done: run.video_done,
        total: run.video_total,
        data_seq: run.data_seq,
        data_kind: run.data_kind,
        message: run.message,
      }));
    }
    for (const job of jobs) {
      running.push(rowOf({
        key: `job:${job.id}`,
        kind: 'job',
        work: 'video',
        project_id: job.project_id,
        import_id: job.import_id,
        job_id: job.id,
        status: job.status,
        done: job.done,
        total: job.total,
        data_seq: job.data_seq,
        data_kind: job.data_kind,
      }));
    }
    for (const take of takes) {
      running.push(rowOf({
        key: `director:${take.id}`,
        kind: 'director',
        work: 'director',
        project_id: take.project_id,
        import_id: take.import_id,
        task_id: take.task_id,
        take_id: take.id,
        status: take.status,
      }));
    }
    for (const card of captions) {
      running.push(rowOf({
        key: `caption:${card.id}`,
        kind: 'caption',
        work: 'caption',
        project_id: card.project_id,
        card_id: card.id,
        status: card.status,
        done: card.progress_value,
        total: card.progress_max,
        progress_percent: card.progress_percent,
        progress_value: card.progress_value,
        progress_max: card.progress_max,
      }));
    }
    for (const job of edits) {
      running.push(rowOf({
        key: `edit:${job.id}`,
        kind: 'edit',
        work: 'edit',
        project_id: job.project_id,
        job_id: job.id,
        status: job.status,
        done: job.progress,
        total: 100,
        progress_percent: job.progress,
      }));
    }
    return { running };
  }
}

module.exports = TaskStatusService;
